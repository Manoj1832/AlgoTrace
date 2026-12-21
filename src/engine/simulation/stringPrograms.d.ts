import type { SimulationStep } from "@/engine/types";

export const MAX_STRING_LEN: number;
export const MAX_WORDS: number;
export const MAX_WORD_LEN: number;
export const MAX_STRING_OPS: number;
export const STRING_PROBLEM_IDS: number[];

export interface StringTraceRange {
  start: number;
  end: number; // exclusive
  label: string;
  color: "blue" | "green" | "red" | "yellow" | "purple" | "orange";
}

export interface StringTraceCursor {
  index: number;
  label: string;
  color: "blue" | "green" | "red" | "yellow" | "purple" | "orange";
}

export interface StringTraceRow {
  label: string;
  text: string;
  ranges: StringTraceRange[];
  cursors: StringTraceCursor[];
  matchedIndices?: number[];
}

export interface StringTraceComparison {
  leftLabel: string;
  leftValue: string;
  op: string;
  rightLabel: string;
  rightValue: string;
  equal: boolean;
}

export interface StringTraceView {
  rows: StringTraceRow[];
  comparison?: StringTraceComparison | null;
  wordList?: string[];
  activeWordIdx?: number;
  matchedPositions?: number[];
  activeFrame?: number;
  mapTitle?: string;
  mapEntries?: Record<string, string | number>;
  outputLabel?: string;
  outputValue?: unknown;
  outputSub?: string;
  status?: string | null;
}

export interface StringSolutionEntry {
  java: string;
  python: string;
  lines: Record<string, { java: number[]; python: number[] }>;
}

export const STRING_SOLUTIONS: Record<number, StringSolutionEntry>;

export function hasSupplementaryUnicode(str: string): boolean;
export function validateStringInput(id: number, input: Record<string, unknown>): string | null;
export function generateStringTrace(id: number, input: Record<string, unknown>): SimulationStep[];
export function runStringOracle(id: number, input: Record<string, unknown>): unknown;
