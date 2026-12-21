export type Difficulty = "Easy" | "Medium" | "Hard";
export type Language = "java" | "python";
export type WorkspaceMode = "learn" | "practice" | "interview";
export type Theme = "dark" | "light";

export type CategoryId =
  | "array-string"
  | "two-pointers"
  | "sliding-window"
  | "matrix"
  | "hashmap"
  | "intervals"
  | "stack"
  | "linked-list"
  | "binary-tree-general"
  | "binary-tree-bfs"
  | "binary-search-tree"
  | "graph-general"
  | "graph-bfs"
  | "trie"
  | "backtracking"
  | "divide-and-conquer"
  | "kadanes-algorithm"
  | "binary-search"
  | "heap"
  | "bit-manipulation"
  | "math"
  | "1d-dp"
  | "multidimensional-dp"
  | "advanced-graphs"
  | "greedy";

export type VisualizerType =
  | "array"
  | "two-pointers"
  | "sliding-window"
  | "hashmap"
  | "stack"
  | "queue"
  | "deque"
  | "linked-list"
  | "tree"
  | "graph"
  | "matrix"
  | "heap"
  | "trie"
  | "backtracking"
  | "dp"
  | "binary-search"
  | "bit"
  | "kadane";

/**
 * Consistent color system across all 150 problems:
 * blue   - current element
 * green  - correct result / maximum / success
 * red    - removed element / invalid condition
 * yellow - comparing elements
 * purple - pointer or recursive call
 * orange - modified value
 * grey   - unvisited or inactive element
 */
export type HighlightColor =
  | "blue"
  | "green"
  | "red"
  | "yellow"
  | "purple"
  | "orange"
  | "grey";

export interface Highlight {
  target: string; // e.g., "array", "map", "stack", "node", "cell", "dp"
  key: string | number; // index, key, node id, or "r,c"
  color: HighlightColor;
  label?: string;
}

export interface StackFrame {
  id: string;
  label: string;
  args: Record<string, string | number | boolean>;
  returnValue?: string | number | boolean;
  status: "active" | "waiting" | "returned" | "pruned";
}

export interface RecursionNode {
  id: string;
  parentId: string | null;
  label: string;
  sublabel?: string;
  status: "active" | "visited" | "valid" | "pruned" | "returned";
  returnValue?: string;
  depth: number;
}

export interface SimulationStep {
  lesson?: import("../lessons/core").Event;
  id: number;
  operation: string;
  javaLines: number[];
  pythonLines: number[];
  variables: Record<string, unknown>;
  pointers: Record<string, number | string>;
  dataStructures: Record<string, unknown>;
  highlights: Highlight[];
  explanation: string;
  condition?: string;
  conditionResult?: boolean;
  output?: unknown;
  callStack?: StackFrame[];
  recursionTree?: RecursionNode[];
  isIterationBoundary?: boolean;
  isOutputStep?: boolean;
  traceKind?: "init" | "read" | "test" | "write" | "call" | "return" | "undo" | "output" | "finish";
  traceMarker?: string;
  traceFrame?: number;
  changedKeys?: string[];
  dryRun?: Record<string, string | number>;
}

export interface ProblemExample {
  name: string;
  inputLabel: string;
  input: Record<string, unknown>;
  expectedOutput: unknown;
  explanation?: string;
}

export interface ApproachDefinition {
  id: string;
  name: string;
  isOptimal: boolean;
  timeComplexity: string;
  spaceComplexity: string;
  intuition: string[]; // max 3 bullets
  steps: string[]; // max 5 steps
  javaCode: string;
  pythonCode: string;
  dryRunColumns: string[];
  stream?: (input: Record<string, unknown>) => Generator<SimulationStep>;
  simulate: (input: Record<string, unknown>) => SimulationStep[];
}

export interface InterviewFollowUp {
  question: string;
  answer: string;
}

export interface InputFieldSpec {
  key: string;
  label: string;
  type: "json-matrix" | "number-array" | "string" | "number" | "string-array" | "char-matrix" | "linked-list" | "tree" | "boolean";
  placeholder: string;
  helper?: string;
}

export interface ProblemReference {
  label: string;
  url: string;
}

export interface ProblemExplanation {
  problem: string; // max 2-3 short sentences
  intuition: string[]; // max 3 bullet points
  whyItWorks: string; // max 2-3 short sentences
  commonMistake: string[]; // 1-2 short points
  edgeCases: string[];
  followUps: InterviewFollowUp[]; // 2-3 concise Q&As
  hints: string[];
}

export interface ProblemDefinition {
  id: number;
  slug: string;
  title: string;
  difficulty: Difficulty;
  category: CategoryId;
  pattern: string;
  visualizer: VisualizerType;
  leetcodeUrl: string;
  references: ProblemReference[];
  explanation: ProblemExplanation;
  inputFields: InputFieldSpec[];
  validateInput: (input: Record<string, unknown>) => string | null;
  examples: ProblemExample[];
  approaches: ApproachDefinition[];
}

export interface CatalogCategory {
  id: CategoryId;
  order: number;
  name: string;
  expectedCount: number;
}

export interface CatalogEntry {
  id: number;
  slug: string;
  title: string;
  difficulty: Difficulty;
  category: CategoryId;
  pattern: string;
  leetcodeUrl: string;
  implemented: boolean;
}
