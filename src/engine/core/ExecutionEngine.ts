import type {
  Highlight,
  RecursionNode,
  SimulationStep,
  StackFrame,
} from "@/engine/types";
import { cloneValue, MAX_SIMULATION_STEPS } from "@/engine/simulation/helpers";

/**
 * OS-inspired Instruction Phase for every simulation step:
 * - FETCH:    Program Counter moves to the line (read-only, NO state mutation yet)
 * - EVALUATE: Condition evaluated against current state before branching
 * - WRITEBACK: Memory / data structure updated after condition succeeds
 * - CALL / RETURN: Sub-function frame pushed or popped on the process call stack
 */
export type InstructionPhase =
  | "FETCH"
  | "EVALUATE"
  | "WRITEBACK"
  | "CALL"
  | "RETURN";

/**
 * Encapsulated Process Call Stack (OS Stack Segment).
 * Manages stack frames cleanly with push/pop/peek invariants.
 */
export class CallStackManager {
  private frames: StackFrame[] = [];

  push(label: string, args: Record<string, string | number | boolean> = {}): StackFrame {
    // Mark current top as waiting while callee executes
    if (this.frames.length > 0) {
      this.frames[this.frames.length - 1] = {
        ...this.frames[this.frames.length - 1],
        status: "waiting",
      };
    }
    const frame: StackFrame = {
      id: `frame-${this.frames.length}-${label}`,
      label,
      args: cloneValue(args),
      status: "active",
    };
    this.frames.push(frame);
    return frame;
  }

  pop(returnValue?: string | number | boolean): StackFrame | undefined {
    const popped = this.frames.pop();
    if (popped && returnValue !== undefined) {
      popped.returnValue = returnValue;
      popped.status = "returned";
    }
    if (this.frames.length > 0) {
      this.frames[this.frames.length - 1] = {
        ...this.frames[this.frames.length - 1],
        status: "active",
      };
    }
    return popped;
  }

  depth(): number {
    return this.frames.length;
  }

  snapshot(): StackFrame[] {
    return cloneValue(this.frames);
  }
}

/**
 * Encapsulated Program Counter (PC) tracking exact Java & Python lines.
 */
export class ProgramCounter {
  public javaLines: number[] = [1];
  public pythonLines: number[] = [1];

  seek(javaLines: number[], pythonLines: number[]): void {
    this.javaLines = [...javaLines];
    this.pythonLines = [...pythonLines];
  }
}

/**
 * OOP Facade + Memento Pattern:
 * Produces immutable SimulationStep snapshots following a strict
 * FETCH / EVALUATE -> WRITEBACK cycle so visuals NEVER update
 * before the corresponding code line executes.
 */
export class ExecutionEngine {
  private readonly steps: SimulationStep[] = [];
  private readonly pc = new ProgramCounter();
  private readonly callStack = new CallStackManager();
  private lastMemory: Record<string, string> = {};

  /**
   * Records an immutable snapshot at the current Program Counter.
   */
  private record(params: {
    phase: InstructionPhase;
    operation: string;
    variables: Record<string, unknown>;
    pointers?: Record<string, number | string>;
    dataStructures: Record<string, unknown>;
    highlights?: Highlight[];
    explanation: string;
    condition?: string;
    conditionResult?: boolean;
    output?: unknown;
    recursionTree?: RecursionNode[];
    isIterationBoundary?: boolean;
    isOutputStep?: boolean;
    dryRun?: Record<string, string | number>;
  }): void {
    if (this.steps.length >= MAX_SIMULATION_STEPS) return;

    const changedKeys: string[] = [];
    const nextMemory: Record<string, string> = {};
    for (const [k, v] of Object.entries(params.variables)) {
      const s = JSON.stringify(v);
      nextMemory[k] = s;
      if (this.lastMemory[k] !== s) {
        changedKeys.push(k);
      }
    }
    this.lastMemory = nextMemory;

    this.steps.push({
      id: this.steps.length,
      operation: `[${params.phase}] ${params.operation}`,
      javaLines: [...this.pc.javaLines],
      pythonLines: [...this.pc.pythonLines],
      variables: cloneValue(params.variables),
      pointers: params.pointers ? cloneValue(params.pointers) : {},
      dataStructures: cloneValue(params.dataStructures),
      highlights: params.highlights ? cloneValue(params.highlights) : [],
      explanation: params.explanation,
      condition: params.condition,
      conditionResult: params.conditionResult,
      output: params.output !== undefined ? cloneValue(params.output) : undefined,
      callStack: this.callStack.depth() > 0 ? this.callStack.snapshot() : undefined,
      recursionTree: params.recursionTree ? cloneValue(params.recursionTree) : undefined,
      isIterationBoundary: params.isIterationBoundary,
      isOutputStep: params.isOutputStep,
      changedKeys,
      dryRun: params.dryRun ? { ...params.dryRun } : undefined,
    });
  }

  /**
   * Two-phase step: first FETCH/EVALUATE using the BEFORE state (no premature visual mutation),
   * then commit WRITEBACK with the AFTER state when provided.
   */
  public step(params: {
    javaLines: number[];
    pythonLines: number[];
    operation: string;
    explanation: string;
    variables: Record<string, unknown>;
    dataStructures: Record<string, unknown>;
    pointers?: Record<string, number | string>;
    highlights?: Highlight[];
    condition?: string;
    conditionResult?: boolean;
    output?: unknown;
    phase?: InstructionPhase;
    recursionTree?: RecursionNode[];
    isIterationBoundary?: boolean;
    isOutputStep?: boolean;
    dryRun?: Record<string, string | number>;
  }): void {
    this.pc.seek(params.javaLines, params.pythonLines);
    this.record({
      phase: params.phase ?? "FETCH",
      ...params,
    });
  }

  public callFunction(
    label: string,
    javaLines: number[],
    pythonLines: number[],
    args: Record<string, string | number | boolean>,
    dataStructures: Record<string, unknown>,
    explanation: string,
    variables: Record<string, unknown> = {}
  ): void {
    this.pc.seek(javaLines, pythonLines);
    this.callStack.push(label, args);
    this.record({
      phase: "CALL",
      operation: `Call ${label}`,
      variables: { ...variables, fn: label },
      dataStructures,
      explanation,
    });
  }

  public returnFunction(
    returnValue: string | number | boolean | undefined,
    javaLines: number[],
    pythonLines: number[],
    dataStructures: Record<string, unknown>,
    explanation: string,
    variables: Record<string, unknown> = {}
  ): void {
    this.pc.seek(javaLines, pythonLines);
    this.callStack.pop(returnValue);
    this.record({
      phase: "RETURN",
      operation: `Return${returnValue !== undefined ? ` ${returnValue}` : ""}`,
      variables: { ...variables, ...(returnValue !== undefined ? { return: returnValue } : {}) },
      dataStructures,
      explanation,
    });
  }

  public build(): SimulationStep[] {
    return this.steps;
  }
}
