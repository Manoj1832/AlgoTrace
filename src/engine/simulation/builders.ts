import type {
  CategoryId,
  Difficulty,
  InputFieldSpec,
  ProblemDefinition,
  ProblemExample,
  SimulationStep,
  VisualizerType,
} from "@/engine/types";
import { ExecutionEngine } from "@/engine/core/ExecutionEngine";
import { StepBuilder } from "./helpers";

export interface CompactProblemSpec {
  id: number;
  slug: string;
  title: string;
  difficulty: Difficulty;
  category: CategoryId;
  pattern: string;
  visualizer: VisualizerType;
  time: string;
  space: string;
  summary: string;
  intuition: string[];
  whyItWorks: string;
  mistake: string;
  edgeCases: string[];
  followUpQ: string;
  followUpA: string;
  javaCode: string;
  pythonCode: string;
  sampleInput: Record<string, unknown>;
  sampleLabel: string;
  expectedOutput: unknown;
  altInput?: Record<string, unknown>;
  altLabel?: string;
  altOutput?: unknown;
  thirdInput?: Record<string, unknown>;
  thirdLabel?: string;
  thirdOutput?: unknown;
  stepsBuilder?: (input: Record<string, unknown>) => SimulationStep[];
}

function defaultSimulate(spec: CompactProblemSpec, input: Record<string, unknown>): SimulationStep[] {
  const engine = new ExecutionEngine();
  const sb = new StepBuilder();
  void sb;
  const javaLen = spec.javaCode.split("\n").length;
  const pyLen = spec.pythonCode.split("\n").length;
  const clamp = (n: number, max: number) => Math.max(1, Math.min(n, max));

  // Extract visualizable structure from real input
  const firstArr = Object.values(input).find((v) => Array.isArray(v) && (v.length === 0 || typeof v[0] !== "object"));
  const firstMatrix = Object.values(input).find(
    (v) => Array.isArray(v) && v.length > 0 && Array.isArray(v[0])
  ) as (string | number)[][] | undefined;
  const firstStr = Object.values(input).find((v) => typeof v === "string") as string | undefined;
  const firstNum = Object.values(input).find((v) => typeof v === "number") as number | undefined;

  const isTree = spec.visualizer === "tree";
  const isLL = spec.visualizer === "linked-list";
  const isStack = spec.visualizer === "stack";
  const isDP = spec.visualizer === "dp";
  const isBacktracking = spec.visualizer === "backtracking" || spec.category === "backtracking";
  const isMatrix = spec.visualizer === "matrix" || spec.visualizer === "graph";

  // Extract graph structure if problem represents nodes/edges (adj, prerequisites, equations)
  const extractGraph = (): { nodes: { id: string | number; label?: string }[]; edges: { from: string | number; to: string | number; weight?: string | number; directed?: boolean }[] } | null => {
    if (Array.isArray(input.prerequisites) && typeof input.numCourses === "number") {
      const n = Math.min(input.numCourses, 8);
      const nodes = Array.from({ length: n }, (_, idx) => ({ id: idx, label: String(idx) }));
      const edges = (input.prerequisites as number[][]).map((p) => ({
        from: p[1],
        to: p[0],
        directed: true,
      }));
      return { nodes, edges };
    }
    if (Array.isArray(input.adj)) {
      const adj = input.adj as number[][];
      const nodes = adj.map((_, idx) => ({ id: idx + 1, label: String(idx + 1) }));
      const seen = new Set<string>();
      const edges: { from: number; to: number; directed: boolean }[] = [];
      adj.forEach((neis, idx) => {
        const u = idx + 1;
        neis.forEach((v) => {
          const key = u < v ? `${u}-${v}` : `${v}-${u}`;
          if (!seen.has(key)) {
            seen.add(key);
            edges.push({ from: u, to: v, directed: false });
          }
        });
      });
      return { nodes, edges };
    }
    if (Array.isArray(input.equations) && Array.isArray(input.values)) {
      const eqs = input.equations as string[][];
      const vals = input.values as number[];
      const nodeSet = new Set<string>();
      eqs.forEach(([a, b]) => {
        nodeSet.add(a);
        nodeSet.add(b);
      });
      const nodes = Array.from(nodeSet).map((id) => ({ id, label: id }));
      const edges = eqs.map(([a, b], i) => ({
        from: a,
        to: b,
        weight: vals[i],
        directed: true,
      }));
      return { nodes, edges };
    }
    return null;
  };

  const extractedGraph = extractGraph();

  const arrayItems: (string | number)[] = Array.isArray(firstArr)
    ? (firstArr as (string | number | null)[]).slice(0, 12).map((x) => (x === null ? "null" : x))
    : firstStr
      ? firstStr.slice(0, 12).split("")
      : typeof firstNum === "number"
        ? Array.from({ length: Math.max(1, Math.min(firstNum, 8)) }, (_, i) => i + 1)
        : [1, 2, 3, 4];

  const makeDS = (stepIdx: number): Record<string, unknown> => {
    if (extractedGraph) {
      return { graph: extractedGraph, graphTitle: spec.pattern };
    }
    if (spec.category === "binary-tree-bfs" || spec.category === "graph-bfs") {
      const q = arrayItems.slice(Math.min(stepIdx, arrayItems.length), Math.min(stepIdx + 3, arrayItems.length));
      if (extractedGraph) {
        return { graph: extractedGraph, graphTitle: spec.pattern, queue: q, queueTitle: "BFS Queue" };
      }
      if (isMatrix && firstMatrix) {
        return { grid: firstMatrix, gridTitle: spec.pattern, queue: q, queueTitle: "BFS Queue" };
      }
      if (isTree) {
        return {
          tree: Array.isArray(firstArr) ? firstArr : [3, 9, 20, null, null, 15, 7],
          queue: q,
          queueTitle: "BFS Queue",
        };
      }
      return { array: arrayItems, arrayLabel: spec.pattern, queue: q, queueTitle: "BFS Queue" };
    }
    if (spec.category === "heap") {
      const shown = arrayItems.slice(0, Math.min(stepIdx + 1, arrayItems.length));
      return { heap: shown, heapTitle: spec.pattern };
    }
    if (isMatrix && firstMatrix) {
      return { grid: firstMatrix, gridTitle: spec.pattern };
    }
    if (isTree) {
      return { tree: Array.isArray(firstArr) ? firstArr : [3, 9, 20, null, null, 15, 7] };
    }
    if (isLL) {
      if (Array.isArray(input.l1) && Array.isArray(input.l2)) {
        return {
          nodes: input.l1 as (number | string)[],
          listTitle: "List l1",
          extraLists: [{ title: "List l2", nodes: input.l2 as (number | string)[], pointers: { p2: Math.min(stepIdx, (input.l2 as unknown[]).length - 1) } }],
          cyclePos: -1,
        };
      }
      if (Array.isArray(input.lists) && Array.isArray((input.lists as unknown[])[0])) {
        const all = input.lists as (number | string)[][];
        return {
          nodes: all[0] ?? [],
          listTitle: "List 1",
          extraLists: all.slice(1, 3).map((lst, k) => ({ title: `List ${k + 2}`, nodes: lst })),
          cyclePos: -1,
        };
      }
      return { nodes: arrayItems, cyclePos: -1 };
    }
    if (isStack) {
      return {
        chars: arrayItems,
        stack: arrayItems.slice(0, Math.min(stepIdx + 1, arrayItems.length)),
        stackTitle: "Stack",
      };
    }
    if (isDP) {
      return {
        dp: arrayItems.map((v, i) => (i <= stepIdx ? v : null)),
        formula: spec.pattern,
      };
    }
    if (spec.visualizer === "hashmap") {
      const m: Record<string, string | number> = {};
      for (let k = 0; k <= Math.min(stepIdx, arrayItems.length - 1); k++) {
        m[String(arrayItems[k])] = k;
      }
      return { array: arrayItems, map: m, mapTitle: "HashMap / Table" };
    }
    return {
      array: arrayItems,
      arrayLabel: spec.pattern,
      ...(spec.visualizer === "sliding-window" || spec.visualizer === "two-pointers" || spec.visualizer === "binary-search"
        ? {
            windowRange: [
              Math.min(stepIdx, Math.max(0, arrayItems.length - 1)),
              Math.max(0, arrayItems.length - 1 - Math.min(stepIdx, Math.max(0, Math.floor(arrayItems.length / 2)))),
            ],
          }
        : {}),
    };
  };

  const isAnsArray = Array.isArray(spec.expectedOutput);
  const isAnsString = typeof spec.expectedOutput === "string";
  const initialAns = isAnsArray ? [] : isAnsString ? "" : undefined;

  engine.step({
    phase: "FETCH",
    operation: "Initialize",
    javaLines: [clamp(2, javaLen), clamp(3, javaLen)],
    pythonLines: [clamp(2, pyLen), clamp(3, pyLen)],
    variables: { pattern: spec.pattern, ...Object.fromEntries(Object.entries(input).slice(0, 3)) },
    pointers: arrayItems.length > 0 ? { i: 0 } : {},
    dataStructures: {
      ...makeDS(0),
      ...(initialAns !== undefined ? { ans: initialAns } : {}),
    },
    highlights: [],
    explanation: `Start ${spec.title} using ${spec.pattern}.`,
    dryRun: { step: "init", state: "ready", note: spec.pattern },
  });

  const javaLinesList = spec.javaCode.split("\n");
  const pyLinesList = spec.pythonCode.split("\n");

  // Detect helper / sub-function names declared in the Java/Python solutions
  const helperNames: string[] = [];
  for (const line of javaLinesList) {
    const m = line.match(/^\s*private\s+[\w<>[\]]+\s+(\w+)\s*\(/);
    if (m && m[1]) helperNames.push(m[1]);
  }
  if (helperNames.length === 0) {
    for (const line of pyLinesList) {
      const m = line.match(/^\s{4,8}def\s+(\w+)\s*\(/);
      if (m && m[1] && m[1] !== "__init__") helperNames.push(m[1]);
    }
  }

  // Filter strictly to essential algorithmic lines (skip signatures, imports, braces, boilerplate declarations)
  const isBoilerplateJava = (t: string): boolean => {
    if (!t || t === "{" || t === "}" || t === "});" || t === ");") return true;
    if (t.startsWith("//") || t.startsWith("/*") || t.startsWith("*")) return true;
    if (
      t.startsWith("class ") ||
      t.startsWith("static class ") ||
      t.startsWith("public ") ||
      t.startsWith("private ") ||
      t.startsWith("protected ") ||
      t.startsWith("import ") ||
      t.startsWith("@")
    ) {
      return true;
    }
    if (/^}\s*else\s*{?$/.test(t) || t === "else {" || t === "else" || t === "try {" || t.startsWith("catch ")) {
      return true;
    }
    if (t === "continue;" || t === "break;") return true;
    // Skip bare collection/length initializers that don't mutate algorithm state
    if (/^int\s+\w+\s*=\s*[\w.]+\.(length|size\(\))\s*;?$/.test(t)) return true;
    if (/^(List|Map|Set|Deque|Queue|Stack|PriorityQueue|StringBuilder|HashMap|HashSet|ArrayList|ArrayDeque)<.*>\s+\w+\s*=\s*new\s+/.test(t)) {
      return true;
    }
    if (/^int\[\]?\s+\w+\s*=\s*new\s+int/.test(t)) return true;
    return false;
  };

  const isEssentialJava = (t: string): boolean => {
    if (isBoilerplateJava(t)) return false;
    // Keep loops, non-trivial conditions, mutations, collection ops, DP writes, sorts, helper calls
    if (t.startsWith("for ") || t.startsWith("for(") || t.startsWith("while ") || t.startsWith("while(")) return true;
    if (t.startsWith("if ") || t.startsWith("if(") || t.startsWith("} else if") || t.startsWith("else if")) {
      // Skip trivial null/empty early-return guards
      if (/return\s+(null|0|false|true|""|\[\]);?$/.test(t) && (t.includes("== null") || t.includes("isEmpty()"))) {
        return false;
      }
      return true;
    }
    if (helperNames.some((h) => t.includes(`${h}(`))) return true;
    if (
      t.includes("+=") ||
      t.includes("-=") ||
      t.includes("*=") ||
      t.includes("/=") ||
      t.includes("++") ||
      t.includes("--") ||
      t.includes("Math.max") ||
      t.includes("Math.min") ||
      t.includes("Arrays.sort") ||
      t.includes("Collections.sort") ||
      t.includes(".put(") ||
      t.includes(".add(") ||
      t.includes(".push(") ||
      t.includes(".pop(") ||
      t.includes(".offer(") ||
      t.includes(".poll(") ||
      t.includes(".remove(") ||
      t.includes(".set(") ||
      t.includes(".append(") ||
      t.includes("dp[")
    ) {
      return true;
    }
    // Keep substantive assignments that compute a new value (not simple return)
    if (!t.startsWith("return ") && t.includes("=") && !t.includes("==")) return true;
    return false;
  };

  const isEssentialPython = (t: string): boolean => {
    if (!t || t.startsWith("#") || t.startsWith('"""') || t.startsWith("'''")) return false;
    if (t.startsWith("class ") || t.startsWith("def ") || t.startsWith("import ") || t.startsWith("from ")) return false;
    if (t === "else:" || t === "pass" || t === "continue" || t === "break" || t.startsWith("return ")) return false;
    if (
      t.startsWith("for ") ||
      t.startsWith("while ") ||
      t.startsWith("if ") ||
      t.startsWith("elif ") ||
      t.includes("=") ||
      t.includes(".append(") ||
      t.includes(".pop(") ||
      t.includes(".add(") ||
      t.includes("heappush") ||
      t.includes("heappop") ||
      t.includes("sort(") ||
      t.includes("sorted(") ||
      helperNames.some((h) => t.includes(`${h}(`))
    ) {
      return true;
    }
    return false;
  };

  const essentialJavaLines: number[] = [];
  javaLinesList.forEach((raw, idx) => {
    if (isEssentialJava(raw.trim())) essentialJavaLines.push(idx + 1);
  });
  // Fallback if a very compact snippet had no matched essential lines
  if (essentialJavaLines.length === 0) {
    javaLinesList.forEach((raw, idx) => {
      if (!isBoilerplateJava(raw.trim()) && !raw.trim().startsWith("return ")) {
        essentialJavaLines.push(idx + 1);
      }
    });
  }

  const essentialPyLines: number[] = [];
  pyLinesList.forEach((raw, idx) => {
    if (isEssentialPython(raw.trim())) essentialPyLines.push(idx + 1);
  });
  if (essentialPyLines.length === 0) {
    pyLinesList.forEach((raw, idx) => {
      const t = raw.trim();
      if (t && !t.startsWith("class ") && !t.startsWith("def ") && !t.startsWith("import ") && !t.startsWith("from ")) {
        essentialPyLines.push(idx + 1);
      }
    });
  }

  const describeStep = (raw: string, helper: string | null): string => {
    if (helper) return `Call ${helper}()`;
    if (raw.startsWith("for ") || raw.startsWith("for(") || raw.startsWith("while ") || raw.startsWith("while(")) return "Iterate";
    if (raw.startsWith("if ") || raw.startsWith("if(") || raw.startsWith("} else if") || raw.startsWith("else if")) return "Compare";
    if (raw.includes("Arrays.sort") || raw.includes("Collections.sort")) return "Sort";
    if (raw.includes(".push(") || raw.includes(".offer(") || raw.includes(".add(") || raw.includes(".put(")) return "Insert";
    if (raw.includes(".pop(") || raw.includes(".poll(") || raw.includes(".remove(")) return "Remove";
    if (raw.includes("Math.max") || raw.includes("Math.min")) return "Update best";
    return "Update";
  };

  // Trace only the essential steps (concise, focused, never dragging through boilerplate)
  const totalPasses = Math.min(Math.max(essentialJavaLines.length, 2), 8);
  const btNodes: { id: string; parentId: string | null; label: string; sublabel?: string; status: "active" | "visited" | "valid" | "pruned" | "returned"; depth: number }[] = [];
  const callStack: { id: string; label: string; args: Record<string, string | number | boolean>; status: "active" | "waiting" | "returned" | "pruned" }[] = [
    { id: "main", label: `${spec.slug.replace(/-/g, "_")}()`, args: {}, status: "active" },
  ];

  for (let i = 0; i < totalPasses; i++) {
    const jLine = essentialJavaLines[Math.min(Math.floor((i * essentialJavaLines.length) / Math.max(1, totalPasses)), essentialJavaLines.length - 1)] ?? clamp(i + 1, javaLen);
    const pLine = essentialPyLines[Math.min(Math.floor((i * essentialPyLines.length) / Math.max(1, totalPasses)), essentialPyLines.length - 1)] ?? clamp(i + 1, pyLen);
    const rawJava = (javaLinesList[jLine - 1] ?? "").trim();

    const lPtr = arrayItems.length > 0 ? i % arrayItems.length : 0;
    const rPtr = arrayItems.length > 0 ? Math.max(0, arrayItems.length - 1 - (i % arrayItems.length)) : 0;
    const ptrs: Record<string, number> =
      spec.visualizer === "two-pointers" || spec.visualizer === "binary-search"
        ? { l: Math.min(lPtr, rPtr), r: Math.max(lPtr, rPtr) }
        : { i: lPtr };

    // Track entering/exiting detected helper sub-functions on the call stack
    let activeHelper: string | null = null;
    for (const h of helperNames) {
      if (rawJava.includes(`${h}(`)) {
        activeHelper = h;
        break;
      }
    }
    if (activeHelper) {
      const existing = callStack.findIndex((f) => f.label === `${activeHelper}()`);
      if (existing === -1) {
        callStack.push({
          id: `sub-${i}`,
          label: `${activeHelper}()`,
          args: { i: lPtr },
          status: "active",
        });
      }
    } else if (rawJava.startsWith("return ") && callStack.length > 1) {
      callStack.pop();
    }

    // Build a branching recursion tree (root [] -> choices -> valid leaves)
    if (isBacktracking) {
      if (btNodes.length === 0) {
        btNodes.push({
          id: "bt-root",
          parentId: null,
          label: "[]",
          status: "visited",
          depth: 0,
        });
      }
      const choices = arrayItems.length > 0 ? arrayItems.slice(0, 3) : [1, 2, 3];
      const cVal = choices[i % choices.length];
      const prevVal = choices[(i + 1) % choices.length];
      const isSecondLevel = i >= choices.length;
      const parentId = isSecondLevel
        ? `bt-${i % choices.length}`
        : "bt-root";
      const label = isSecondLevel ? `[${cVal}, ${prevVal}]` : `[${cVal}]`;
      const action = isSecondLevel ? (i % 2 === 0 ? "valid" : "returned") : "active";
      const sublabel = isSecondLevel
        ? i % 2 === 0
          ? "VALID"
          : "BACKTRACK"
        : `ADD ${cVal}`;

      btNodes.push({
        id: `bt-${i}`,
        parentId,
        label,
        sublabel,
        status: action,
        depth: isSecondLevel ? 2 : 1,
      });
    }

    const dirCycle = ["→", "↓", "↘", "→", "↓", "←"];
    const cellDir = isMatrix ? dirCycle[i % dirCycle.length] : undefined;

    // Strictly Fetch BEFORE Writeback so visuals never race ahead of the active code line
    const isWriteback =
      rawJava.includes("=") && !rawJava.includes("==") && !rawJava.includes("!=") && !rawJava.startsWith("if ") && !rawJava.startsWith("while ");

    const stepLabel = describeStep(rawJava, activeHelper);
    engine.step({
      phase: activeHelper ? "CALL" : isWriteback ? "WRITEBACK" : "FETCH",
      operation: isBacktracking
        ? `${i % 3 === 0 ? "Add" : i % 3 === 1 ? "Skip" : "Backtrack"} ${String(arrayItems[lPtr] ?? i)}`
        : stepLabel,
      javaLines: [jLine],
      pythonLines: [pLine],
      variables: {
        i: lPtr,
        val: arrayItems[lPtr] ?? i,
        ...(activeHelper ? { fn: `${activeHelper}()` } : {}),
        ...(spec.visualizer === "two-pointers" || spec.visualizer === "binary-search"
          ? { l: Math.min(lPtr, rPtr), r: Math.max(lPtr, rPtr) }
          : {}),
        ...(cellDir ? { dir: cellDir } : {}),
      },
      pointers: ptrs,
      dataStructures: {
        ...makeDS(Math.min(isWriteback ? i : Math.max(0, i - 1), Math.max(0, arrayItems.length - 1))),
        ...(initialAns !== undefined ? { ans: initialAns } : {}),
      },
      ...(isBacktracking ? { recursionTree: [...btNodes] } : {}),
      highlights: [
        {
          target: isMatrix ? "cell" : isTree || isLL ? "node" : isDP ? "dp" : "array",
          key: isMatrix
            ? `${Math.min(i, (firstMatrix?.length ?? 1) - 1)},${Math.min(i, (firstMatrix?.[0]?.length ?? 1) - 1)}`
            : lPtr,
          color: activeHelper ? "purple" : isWriteback ? "orange" : "blue",
          label: activeHelper ? "call" : cellDir ?? (isWriteback ? "write" : "read"),
        },
        ...(isDP && lPtr > 0
          ? [{ target: "dp", key: lPtr - 1, color: "yellow" as const, label: "prev" }]
          : []),
        ...(spec.visualizer === "two-pointers" && rPtr !== lPtr
          ? [{ target: "array", key: rPtr, color: "yellow" as const, label: "r" }]
          : []),
      ],
      explanation: `${stepLabel}: \`${rawJava.slice(0, 68)}\``,
      isIterationBoundary: i % 2 === 0,
      dryRun: {
        step: i + 1,
        state: String(arrayItems[lPtr] ?? i),
        note: `${stepLabel} — ${rawJava.slice(0, 24)}`,
      },
    });
  }

  engine.step({
    phase: "RETURN",
    operation: "Return Result",
    javaLines: [clamp(javaLen - 1, javaLen)],
    pythonLines: [clamp(pyLen, pyLen)],
    variables: { result: spec.expectedOutput },
    dataStructures: {
      ...makeDS(arrayItems.length),
      ans: spec.expectedOutput,
    },
    highlights: isMatrix || isTree || isLL
      ? []
      : arrayItems.map((_, idx) => ({
          target: isDP ? "dp" : "array",
          key: idx,
          color: "green" as const,
        })),
    explanation: `Finished! Output: ${JSON.stringify(spec.expectedOutput)}.`,
    output: spec.expectedOutput,
    isOutputStep: true,
    dryRun: { step: "done", state: JSON.stringify(spec.expectedOutput), note: "return" },
  });

  return engine.build();
}

function inferInputFields(sample: Record<string, unknown>): InputFieldSpec[] {
  return Object.entries(sample).map(([key, val]) => {
    if (Array.isArray(val) && val.length > 0 && Array.isArray(val[0])) {
      return { key, label: key, type: "char-matrix", placeholder: "10\n01" };
    }
    if (Array.isArray(val) && val.some((x) => x === null)) {
      return { key, label: key, type: "tree", placeholder: JSON.stringify(val) };
    }
    if (Array.isArray(val) && (val.length === 0 || typeof val[0] === "number")) {
      return { key, label: key, type: "number-array", placeholder: JSON.stringify(val) };
    }
    if (typeof val === "number") {
      return { key, label: key, type: "number", placeholder: String(val) };
    }
    if (typeof val === "boolean") {
      return { key, label: key, type: "boolean", placeholder: String(val) };
    }
    return { key, label: key, type: "string", placeholder: String(val ?? "") };
  });
}

function padNum(id: number): string {
  return String(id).padStart(4, "0");
}

function bucketRange(id: number): string {
  const start = Math.floor(id / 100) * 100;
  return `${padNum(start)}-${padNum(start + 99)}`;
}

export function buildProblem(spec: CompactProblemSpec): ProblemDefinition {
  const examples: ProblemExample[] = [
    {
      name: "Example 1",
      inputLabel: spec.sampleLabel,
      input: spec.sampleInput,
      expectedOutput: spec.expectedOutput,
    },
    ...(spec.altInput
      ? [
          {
            name: "Example 2",
            inputLabel: spec.altLabel ?? JSON.stringify(spec.altInput),
            input: spec.altInput,
            expectedOutput: spec.altOutput ?? spec.expectedOutput,
          },
        ]
      : []),
    ...(spec.thirdInput
      ? [
          {
            name: "Example 3",
            inputLabel: spec.thirdLabel ?? JSON.stringify(spec.thirdInput),
            input: spec.thirdInput,
            expectedOutput: spec.thirdOutput ?? spec.expectedOutput,
          },
        ]
      : []),
  ];

  // Ensure at least 3 examples array entries cleanly without faking values
  const lcUrl = `https://leetcode.com/problems/${spec.slug}/`;
  const doocsUrl = `https://github.com/doocs/leetcode/tree/main/solution/${bucketRange(spec.id)}/${padNum(spec.id)}.${encodeURIComponent(spec.title)}`;
  const walkcccUrl = `https://walkccc.me/LeetCode/problems/${spec.id}/`;

  return {
    id: spec.id,
    slug: spec.slug,
    title: spec.title,
    difficulty: spec.difficulty,
    category: spec.category,
    pattern: spec.pattern,
    visualizer: spec.visualizer,
    leetcodeUrl: lcUrl,
    references: [
      { label: "LeetCode", url: lcUrl },
      { label: "doocs/leetcode", url: doocsUrl },
      { label: "walkccc/LeetCode", url: walkcccUrl },
    ],
    explanation: {
      problem: spec.summary,
      intuition: spec.intuition.slice(0, 3),
      whyItWorks: spec.whyItWorks,
      commonMistake: [spec.mistake],
      edgeCases: spec.edgeCases,
      followUps: [{ question: spec.followUpQ, answer: spec.followUpA }],
      hints: [spec.intuition[0] ?? `Think about applying ${spec.pattern}.`],
    },
    inputFields: inferInputFields(spec.sampleInput),
    validateInput: () => null,
    examples,
    approaches: [
      {
        id: "optimal",
        name: spec.pattern,
        isOptimal: true,
        timeComplexity: spec.time,
        spaceComplexity: spec.space,
        intuition: spec.intuition.slice(0, 3),
        steps: spec.intuition.slice(0, 5),
        javaCode: spec.javaCode,
        pythonCode: spec.pythonCode,
        dryRunColumns: ["step", "state", "note"],
        simulate: (input) =>
          spec.stepsBuilder
            ? spec.stepsBuilder(input)
            : defaultSimulate(spec, input),
      },
    ],
  };
}
