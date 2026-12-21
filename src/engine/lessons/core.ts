import type { Kind } from "../core/TraceEngine";
import type { ApproachDefinition, SimulationStep, StackFrame, Language } from "../types";
import { validateLesson } from "./inputs";

export type Inputs = {
  n: number;
  k: number;
  target: number;
  amount: number;
  nums: number[];
  candidates: number[];
  prices: number[];
  coins: number[];
  grid: number[][];
  triangle: number[][];
  board: string[][];
  matrix: string[][];
  digits: string;
  word: string;
  word1: string;
  word2: string;
  s: string;
  s1: string;
  s2: string;
  s3: string;
  wordDict: string[];
};
export type Value = number | string | boolean;
export type Point = [number, number];
export type Vars = Record<string, Value>;
export type Read = { at: Point; label: string; value: Value; winner: boolean; version: number };
export type Memory = (Value | null)[][];
export type Table = {
  type: "dp";
  meaning: string;
  memory: Memory;
  rows: string[];
  columns: string[];
  target?: Point;
  reads: Read[];
  formula: string;
  before?: Value | null;
  after?: Value;
  inputAt?: Point;
  layer?: string;
  stage: "focus" | "read" | "decide" | "commit" | "other";
  best?: Value;
};
export type Node = StackFrame & { parent?: string; edge: string; path: Value[]; anchor: string };
export type Search = {
  type: "search";
  stack: Node[];
  path: Value[];
  saved: unknown[];
  flags?: boolean[];
  at?: Point;
  focus?: number;
  conflict?: number;
  options?: string;
  rejected?: boolean;
  stage: "enter" | "resume" | "choose" | "save" | "undo" | "other";
  count?: number;
};
export type Event = {
  tag: string;
  kind: Kind;
  why: string;
  vars: Vars;
  view: Table | Search;
  result?: unknown; // present only at the method return
  primary?: boolean; // first phase of a statement, for native parity tests
};
export type Lesson = {
  source: string;
  run: (x: Inputs) => Generator<Event>;
};
export type Metadata = Omit<
  ApproachDefinition,
  "javaCode" | "pythonCode" | "simulate" | "dryRunColumns" | "stream"
>;
export type Source = { code: string; locations: Map<string, number> };

// One row holds the marker and both statements. Indentation defines blocks.
// A star marks a loop iteration. A Java-only local class encloses recursive helpers.
export function renderSource(source: string, lang: Language, instrument = false): Source {
  const java = lang === "java",
    locations = new Map<string, number>();
  const out = java ? ["import java.util.*;", "class Solution {"] : ["class Solution:"];
  let depth = 0,
    nested = false;
  for (const line of source.trim().split("\n")) {
    const level = (line.length - line.trimStart().length) / 2;
    const [raw, j, p] = line.trim().split("~");
    if (p === undefined || level > depth) throw Error("Bad source row " + line);
    if (java) while (depth > level) out.push("  ".repeat(depth--) + "}");
    else depth = level;
    if (level === 1) nested = false;
    if (raw === "helper") nested = true;
    const tag = raw.replace("*", ""),
      loop = raw.startsWith("*");
    const indent = (java ? "  " : "    ").repeat(1 + level - Number(!java && nested));
    const statement = java ? j : p;
    const block = j.endsWith("{");
    const probe = instrument && tag && tag !== "helper" && tag !== "method" && tag !== "dfs";
    const hit = java ? 'Probe.hit("' + tag + '");' : 'hit("' + tag + '")';
    if (probe && !loop) out.push(indent + hit);
    if (statement) {
      if (locations.has(tag)) throw Error("Repeated marker " + tag);
      out.push(indent + statement + (java && !block ? ";" : ""));
      locations.set(tag, out.length);
    }
    if (probe && loop) out.push(indent + (java ? "  " : "    ") + hit);
    if (block) depth = level + 1;
  }
  if (java) while (depth >= 0) out.push("  ".repeat(depth--) + "}");
  return { code: out.join("\n"), locations };
}

export function lessonApproach(id: number, lesson: Lesson, meta: Metadata): ApproachDefinition {
  const java = renderSource(lesson.source, "java"),
    python = renderSource(lesson.source, "python");
  function* stream(input: Record<string, unknown>): Generator<SimulationStep> {
    const issue = validateLesson(id, input);
    if (issue) throw Error(issue);
    let index = 0,
      prev: Vars = {},
      done = false;
    for (const e of lesson.run(input as Inputs)) {
      const { tag, kind, view, vars, why } = e;
      const j = java.locations.get(tag),
        p = python.locations.get(tag);
      if (done || !j || !p) throw Error("Invalid lesson marker " + tag + " on #" + id);
      done = kind === "finish";
      const dp = view.type === "dp" ? view : null;
      const stack = view.type === "search" ? view.stack : undefined;
      yield {
        id: index++,
        operation: tag,
        javaLines: [j],
        pythonLines: [p],
        lesson: e,
        variables: vars,
        changedKeys: Object.keys(vars).filter((k) => vars[k] !== prev[k]),
        pointers: {},
        highlights: [],
        explanation: why,
        callStack: stack,
        dataStructures:
          view.type === "search" ? { path: view.path, ans: view.count ?? view.saved } : { dp: view.memory },
        isIterationBoundary: dp ? dp.stage === "commit" : view.stage === "choose",
        isOutputStep: done,
        ...(done ? { output: e.result } : {}),
        dryRun: dp
          ? { State: dp.target?.join(",") ?? tag, Phase: dp.stage === "other" ? kind : dp.stage, Detail: why }
          : { Action: kind, Call: stack?.at(-1)?.label ?? "main", Detail: why },
      };
      prev = vars;
    }
    if (!done) throw Error("Missing lesson return");
  }
  return {
    ...meta,
    javaCode: java.code,
    pythonCode: python.code,
    stream,
    dryRunColumns: [17, 22, 39, 46, 52, 77, 79].includes(id)
      ? ["Action", "Call", "Detail"]
      : ["State", "Phase", "Detail"],
    simulate(input) {
      return Array.from(stream(input));
    },
  };
}
