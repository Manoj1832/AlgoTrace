import type { SimulationStep } from "@/engine/types";
import type { Kind, View } from "./TraceEngine";

/**
 * Classifies a SimulationStep into a semantic TraceEngine event Kind
 * so Essential, Full, and Output views work consistently across all 150 problems.
 */
export function classifyStepKind(
  step: SimulationStep,
  prev: SimulationStep | null,
  isFirst: boolean,
  isLast: boolean
): Kind {
  if (step.lesson) return step.lesson.kind;
  if (step.traceKind) return step.traceKind;
  if (isLast || step.isOutputStep || step.output !== undefined) return "finish";
  if (isFirst) return "init";

  const op = step.operation.toLowerCase();
  if (op.includes("backtrack") || op.includes("undo") || op.includes("pop ")) {
    return "undo";
  }

  // Real incremental output write (ans/res/results array or string actually changed)
  if (prev) {
    const curAns = step.dataStructures.ans;
    const prevAns = prev.dataStructures.ans;
    if (curAns !== undefined && JSON.stringify(curAns) !== JSON.stringify(prevAns)) {
      return "output";
    }
    const curResults = step.dataStructures.results;
    const prevResults = prev.dataStructures.results;
    if (Array.isArray(curResults) && JSON.stringify(curResults) !== JSON.stringify(prevResults)) {
      return "output";
    }
  } else if (step.dataStructures.ans !== undefined) {
    const a = step.dataStructures.ans;
    if ((Array.isArray(a) && a.length > 0) || (typeof a === "string" && a.length > 0)) {
      return "output";
    }
  }

  // Call stack depth change → call or return
  const curDepth = step.callStack?.length ?? 0;
  const prevDepth = prev?.callStack?.length ?? 0;
  if (curDepth > prevDepth) return "call";
  if (curDepth < prevDepth) return "return";

  // Comparisons / conditions
  if (step.condition !== undefined || step.conditionResult !== undefined) {
    return "test";
  }

  // Pure read / bookkeeping detection
  if (op.startsWith("read ") || op.startsWith("check ") || op.startsWith("skip ")) {
    return "read";
  }

  return "write";
}

export function isVisibleInView(
  steps: SimulationStep[],
  index: number,
  view: View
): boolean {
  if (index < 0 || index >= steps.length) return false;
  if (view === "full") return true;
  const kind = classifyStepKind(
    steps[index],
    index > 0 ? steps[index - 1] : null,
    index === 0,
    index === steps.length - 1
  );
  if (view === "essential") return kind !== "read";
  return kind === "output" || kind === "finish";
}

/** Find next visible stop strictly after `from` in the selected view. */
export function findNextInView(steps: SimulationStep[], from: number, view: View): number {
  const max = Math.max(0, steps.length - 1);
  for (let i = from + 1; i < steps.length; i++) {
    if (isVisibleInView(steps, i, view)) return i;
  }
  return max;
}

/** Find previous visible stop strictly before `from` in the selected view. */
export function findPrevInView(steps: SimulationStep[], from: number, view: View): number {
  for (let i = from - 1; i >= 0; i--) {
    if (isVisibleInView(steps, i, view)) return i;
  }
  return 0;
}

/** Next decision / comparison stop strictly after `from`. */
export function findNextDecision(steps: SimulationStep[], from: number): number {
  const max = Math.max(0, steps.length - 1);
  for (let i = from + 1; i < steps.length; i++) {
    const k = classifyStepKind(steps[i], i > 0 ? steps[i - 1] : null, i === 0, i === steps.length - 1);
    if (k === "test" || k === "finish") return i;
  }
  return max;
}

/** Next real output write or finish strictly after `from`. */
export function findNextOutput(steps: SimulationStep[], from: number): number {
  const max = Math.max(0, steps.length - 1);
  for (let i = from + 1; i < steps.length; i++) {
    const k = classifyStepKind(steps[i], i > 0 ? steps[i - 1] : null, i === 0, i === steps.length - 1);
    if (k === "output" || k === "finish") return i;
  }
  return max;
}

/** Step Over: advance until call stack depth is <= current depth. */
export function findStepOver(steps: SimulationStep[], from: number): number {
  const max = Math.max(0, steps.length - 1);
  if (from >= max) return max;
  const baseDepth = steps[from]?.callStack?.length ?? 0;
  if (baseDepth === 0) return Math.min(max, from + 1);
  // A lesson call already shows the entered frame. Stop when its caller resumes.
  if (steps[from].lesson?.kind === "call") {
    for (let i = from + 1; i <= max; i++) {
      if ((steps[i].callStack?.length ?? 0) < baseDepth) return i;
    }
    return max;
  }
  for (let i = from + 1; i < steps.length; i++) {
    if ((steps[i]?.callStack?.length ?? 0) <= baseDepth) return i;
  }
  return max;
}

/** Step Out: advance until call stack depth drops strictly below current depth. */
export function findStepOut(steps: SimulationStep[], from: number): number {
  const max = Math.max(0, steps.length - 1);
  if (from >= max) return max;
  const baseDepth = steps[from]?.callStack?.length ?? 0;
  if (baseDepth <= 1 && !steps[from].lesson) return max;
  for (let i = from + 1; i < steps.length; i++) {
    if ((steps[i]?.callStack?.length ?? 0) < baseDepth) return i;
  }
  return max;
}
