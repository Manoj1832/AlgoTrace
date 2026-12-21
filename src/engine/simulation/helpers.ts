import type {
  Highlight,
  HighlightColor,
  RecursionNode,
  SimulationStep,
  StackFrame,
} from "@/engine/types";
import { annotate } from "./trace";

export const MAX_SIMULATION_STEPS = 800;

export function cloneValue<T>(value: T): T {
  if (value === null || typeof value !== "object") return value;
  if (Array.isArray(value)) return value.map((item) => cloneValue(item)) as unknown as T;
  const copy: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    copy[k] = cloneValue(v);
  }
  return copy as T;
}

/** Keys of dp / grid cells whose value differs from the previous step. */
export function changedCells(prev: Record<string, unknown>, next: Record<string, unknown>): Highlight[] {
  const out: Highlight[] = [];
  const a = prev.dp, b = next.dp;
  if (Array.isArray(a) && Array.isArray(b) && a.length === b.length && prev.dpLabel === next.dpLabel) {
    b.forEach((v, i) => {
      if (v !== a[i]) out.push({ target: "dp", key: i, color: "orange" });
    });
  }
  const g = prev.grid, n = next.grid;
  if (Array.isArray(g) && Array.isArray(n) && g.length === n.length && prev.gridTitle === next.gridTitle) {
    n.forEach((row, r) => {
      if (!Array.isArray(row) || !Array.isArray(g[r]) || row.length !== g[r].length) return;
      row.forEach((v, c) => {
        if (v !== g[r][c]) out.push({ target: "cell", key: `${r},${c}`, color: "orange" });
      });
    });
  }
  return out;
}

export class StepBuilder {
  private steps: SimulationStep[] = [];
  private prevVars: Record<string, string> = {};

  add(params: {
    operation: string;
    javaLines: number[];
    pythonLines: number[];
    variables: Record<string, unknown>;
    pointers?: Record<string, number | string>;
    dataStructures?: Record<string, unknown>;
    highlights?: Highlight[];
    explanation: string;
    condition?: string;
    conditionResult?: boolean;
    output?: unknown;
    callStack?: StackFrame[];
    recursionTree?: RecursionNode[];
    isIterationBoundary?: boolean;
    isOutputStep?: boolean;
    dryRun?: Record<string, string | number>;
  }): void {
    if (this.steps.length >= MAX_SIMULATION_STEPS) return;

    const changedKeys: string[] = [];
    const nextVars: Record<string, string> = {};
    for (const [k, v] of Object.entries(params.variables)) {
      const serialized = JSON.stringify(v);
      nextVars[k] = serialized;
      if (this.prevVars[k] !== serialized) {
        changedKeys.push(k);
      }
    }
    this.prevVars = nextVars;

    const highlights = params.highlights ? cloneValue(params.highlights) : [];
    const marked = new Set(highlights.map((x) => `${x.target}:${x.key}`));
    const previous = this.steps.at(-1)?.dataStructures ?? {};
    for (const x of changedCells(previous, params.dataStructures ?? {})) {
      if (!marked.has(`${x.target}:${x.key}`)) highlights.push(x);
    }

    const structures = params.dataStructures ? cloneValue(params.dataStructures) : {};
    annotate(previous, structures, highlights);

    this.steps.push({
      id: this.steps.length,
      operation: params.operation,
      javaLines: params.javaLines,
      pythonLines: params.pythonLines,
      variables: cloneValue(params.variables),
      pointers: params.pointers ? cloneValue(params.pointers) : {},
      dataStructures: structures,
      highlights,
      explanation: params.explanation,
      condition: params.condition,
      conditionResult: params.conditionResult,
      output: params.output !== undefined ? cloneValue(params.output) : undefined,
      callStack: params.callStack ? cloneValue(params.callStack) : undefined,
      recursionTree: params.recursionTree ? cloneValue(params.recursionTree) : undefined,
      isIterationBoundary: params.isIterationBoundary,
      isOutputStep: params.isOutputStep,
      changedKeys,
      dryRun: params.dryRun ? { ...params.dryRun } : undefined,
    });
  }

  build(): SimulationStep[] {
    return this.steps;
  }
}

export function getHighlightColorVar(color: HighlightColor): {
  stroke: string;
  bg: string;
  label: string;
} {
  switch (color) {
    case "blue":
      return { stroke: "var(--hl-blue)", bg: "var(--hl-blue-bg)", label: "Current" };
    case "green":
      return { stroke: "var(--hl-green)", bg: "var(--hl-green-bg)", label: "Result / Match" };
    case "red":
      return { stroke: "var(--hl-red)", bg: "var(--hl-red-bg)", label: "Invalid / Removed" };
    case "yellow":
      return { stroke: "var(--hl-yellow)", bg: "var(--hl-yellow-bg)", label: "Comparing" };
    case "purple":
      return { stroke: "var(--hl-purple)", bg: "var(--hl-purple-bg)", label: "Pointer / Call" };
    case "orange":
      return { stroke: "var(--hl-orange)", bg: "var(--hl-orange-bg)", label: "Modified" };
    case "grey":
    default:
      return { stroke: "var(--border-strong)", bg: "var(--hl-grey-bg)", label: "Unvisited" };
  }
}

export function findNextIterationStep(steps: SimulationStep[], current: number): number {
  for (let i = current + 1; i < steps.length; i++) {
    if (steps[i].isIterationBoundary) return i;
  }
  return Math.max(0, steps.length - 1);
}

export function findNextOutputStep(steps: SimulationStep[], current: number): number {
  for (let i = current + 1; i < steps.length; i++) {
    if (steps[i].isOutputStep) return i;
  }
  return Math.max(0, steps.length - 1);
}
