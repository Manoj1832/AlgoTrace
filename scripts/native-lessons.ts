// Run via CHECK_NATIVE=1 pnpm vitest run src/tests/lessons.test.ts
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { renderSource, type Lesson } from "../src/engine/lessons/core";
import type { ProblemDefinition, ApproachDefinition } from "../src/engine/types";

const lit = JSON.stringify;
function javaLiteral(key: string, x: unknown): string {
  if (!Array.isArray(x)) return lit(x);
  if (key === "wordDict") return "List.of(" + x.map((v) => lit(v)).join(",") + ")";
  if (key === "triangle")
    return "List.of(" + x.map((row) => "List.of(" + row.join(",") + ")").join(",") + ")";
  if (key === "matrix" || key === "board")
    return "new char[][]{" + x.map((row) => lit(row.join("")) + ".toCharArray()").join(",") + "}";
  return "new int" + (key === "grid" ? "[][]" : "[]") + lit(x).replaceAll("[", "{").replaceAll("]", "}");
}
function javaOutput(x: unknown): string {
  return Array.isArray(x) ? "[" + x.map(javaOutput).join(", ") + "]" : String(x);
}

export function verifyNative(
  all: {
    id: number;
    lesson: Lesson;
    p: ProblemDefinition;
    approach: ApproachDefinition;
    cases: [Record<string, unknown>, unknown][];
  }[],
) {
  const dir = mkdtempSync(join(tmpdir(), "algotrace-dp-"));
  const java = [
    "import java.util.*;",
    "class Probe {",
    'static StringJoiner tags = new StringJoiner(" ");',
    "static void hit(String name) { tags.add(name); }",
    "static void check(int id,Object value,String expected,String order) {",
    ' if (!String.valueOf(value).equals(expected) || !tags.toString().equals(order)) throw new AssertionError("Mismatch #" + id + " got " + value + " tags " + tags);',
    ' tags = new StringJoiner(" "); }',
    "public static void main(String[] args) {",
  ];
  const py = ["tags=[]", "def hit(name): tags.append(name)"];
  const classes: string[] = [];
  let total = 0,
    count = 0;
  for (const { id, lesson, p, approach, cases } of all) {
    const name = "Solution" + id;
    const code = renderSource(lesson.source, "java", true).code.split("\n").slice(1).join("\n");
    classes.push(code.replace("class Solution", "class " + name));
    const pyCode = renderSource(lesson.source, "python", true).code.replace(
      "class Solution",
      "class " + name,
    );
    py.push(pyCode);
    const fn = pyCode.match(/def (\w+)\(/)![1];
    for (const [input, want] of cases) {
      const args = p.inputFields.map((f) => f.key);
      const tags = approach
        .simulate(input)
        .filter((s) => s.lesson?.primary !== false)
        .map((s) => s.operation);
      total += tags.length;
      count++;
      const jArgs = args.map((k) => javaLiteral(k, input[k])).join(",");
      const pArgs = args.map((k) => lit(input[k])).join(",");
      java.push(
        "check(" +
          id +
          ", new " +
          name +
          "()." +
          fn +
          "(" +
          jArgs +
          "), " +
          lit(javaOutput(want)) +
          ", " +
          lit(tags.join(" ")) +
          ");",
      );
      py.push(
        "tags.clear()",
        "value = " + name + "()." + fn + "(" + pArgs + ")",
        "assert value == " +
          (typeof want === "boolean" ? (want ? "True" : "False") : lit(want)) +
          ' and " ".join(tags) == ' +
          lit(tags.join(" ")) +
          ", (" +
          id +
          ",value,tags)",
      );
    }
  }
  java.push("}}", ...classes);
  try {
    for (const [cmd, file, lines] of [
      ["python3", "check.py", py],
      ["java", "Probe.java", java],
    ] as const) {
      writeFileSync(join(dir, file), lines.join("\n"));
      execFileSync(cmd, [file], { cwd: dir, timeout: 120000 });
      console.log(
        cmd + " matched " + all.length + " solutions, " + count + " cases, " + total + " ordered operations.",
      );
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
