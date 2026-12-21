/**
 * Trace Engine v2 — adapted from Trace-Reference-v2/engine.ts.
 * Separates execution, state, and rendering:
 * - Private scan cursor: only publishing a complete stop moves the public cursor.
 * - Immutable Snapshot delivered to renderers (never the live mutable Replay).
 * - Strict read/test immutability, frame validation, and target slot checks.
 * - Failure latch: retrying after an invalid event stops at the exact same boundary.
 * - Ticketed + revision-guarded cancellable Player scheduler (`play` & `once`).
 * - Prefix-only `outputSource(field, slot?)` lookup for "Why this value?".
 */

export type Kind =
  | "init"
  | "read"
  | "test"
  | "write"
  | "call"
  | "return"
  | "undo"
  | "output"
  | "finish";

export type View = "full" | "essential" | "output";

export type Value =
  | string
  | number
  | boolean
  | null
  | readonly Value[]
  | { readonly [name: string]: Value };

export type Memory = Readonly<Record<string, Value>>;

export interface Target {
  readonly field: string;
  readonly slot?: number;
}

export interface TraceEvent {
  readonly kind: Kind;
  readonly anchor: string;
  readonly why: string;
  readonly patch: Memory;
  readonly frame: number;
  readonly target?: Target;
}

export type Snapshot = Readonly<{
  runId: number;
  cursor: number;
  current: TraceEvent | undefined;
  state: Memory;
  activeFrame: number;
  finished: boolean;
}>;

export type Command =
  | { kind: "next" | "back"; view: View }
  | { kind: "over" | "out" | "decision" };

export function traceEvent(
  kind: Kind,
  anchor: string,
  why: string,
  patch: Memory = {},
  frame = 0,
  target?: Target
): TraceEvent {
  return { kind, anchor, why, patch, frame, ...(target ? { target } : {}) };
}

function freeze<T>(value: T): T {
  if (value !== null && typeof value === "object" && !Object.isFrozen(value)) {
    // Freeze first so a cyclic reference cannot recurse indefinitely.
    Object.freeze(value);
    for (const child of Object.values(value)) freeze(child);
  }
  return value;
}

export function visible(e: TraceEvent, view: View): boolean {
  if (view === "full") return true;
  if (view === "essential") return e.kind !== "read";
  if (view === "output") return e.kind === "output" || e.kind === "finish";
  throw new TypeError("Unknown playback view");
}

interface Scope {
  id: number;
  parent?: Scope;
}

interface Entry {
  e: TraceEvent;
  state: Memory;
  scope: Scope;
}

const empty = Object.freeze({}) as Memory;
const root: Scope = { id: 0 };
const known = new Set<string>([
  "init",
  "read",
  "test",
  "write",
  "call",
  "return",
  "undo",
  "output",
  "finish",
]);
let nextRunId = 0;

export class Replay {
  readonly runId = ++nextRunId;
  #stream: Generator<TraceEvent, void, unknown>;
  #history: Entry[] = [];
  #calls = new Set<number>();
  #failure?: Error;
  #pos = 0;
  #published = 0;
  #revision = 0;

  constructor(stream: Generator<TraceEvent, void, unknown>) {
    this.#stream = stream;
  }

  get cursor(): number {
    return this.#pos;
  }

  get length(): number {
    return this.#history.length;
  }

  get publishedLength(): number {
    return this.#published;
  }

  get current(): TraceEvent | undefined {
    return this.#history[this.#pos - 1]?.e;
  }

  get state(): Memory {
    return this.#history[this.#pos - 1]?.state ?? empty;
  }

  get finished(): boolean {
    return this.current?.kind === "finish";
  }

  get revision(): number {
    return this.#revision;
  }

  get activeFrame(): number {
    return this.#history[this.#pos - 1]?.scope.id ?? 0;
  }

  get failure(): Error | undefined {
    return this.#failure;
  }

  #snapshot(pos: number): Snapshot {
    const row = this.#history[pos - 1];
    return Object.freeze({
      runId: this.runId,
      cursor: pos,
      current: row?.e,
      state: row?.state ?? empty,
      activeFrame: row?.scope.id ?? 0,
      finished: row?.e.kind === "finish",
    });
  }

  /** Return an immutable snapshot of the currently published frame. */
  snapshot(): Snapshot {
    return this.#snapshot(this.#pos);
  }

  /**
   * "Why this value?" lookup — searches ONLY the published prefix (<= cursor).
   * Future producers are never visible after rewinding.
   */
  outputSource(field: string, slot?: number): Snapshot | undefined {
    for (let i = this.#pos - 1; i >= 0; i--) {
      const { kind, target } = this.#history[i].e;
      if (
        kind === "output" &&
        target?.field === field &&
        (slot === undefined || target.slot === slot)
      ) {
        return this.#snapshot(i + 1);
      }
    }
    return undefined;
  }

  /**
   * Append at most one event. Cached rows are immutable so a cancelled scan
   * can be replayed without resuming the generator twice or leaking state.
   */
  #get(index: number): Entry {
    if (index < this.#history.length) return this.#history[index];
    if (this.#failure) throw this.#failure;
    try {
      const prev = this.#history.at(-1);
      const item = this.#stream.next();
      if (item.done) throw new Error("Trace ended without a top-level finish event");
      const e = freeze(structuredClone(item.value));
      if (!known.has(e.kind) || !e.anchor?.trim()) {
        throw new Error("Unknown operation or empty source anchor");
      }
      if (!Number.isSafeInteger(e.frame) || e.frame < 0) {
        throw new Error("Invalid frame ID");
      }
      const keys = Object.keys(e.patch);
      if ((e.kind === "test" || e.kind === "read") && keys.length > 0) {
        throw new Error(`A ${e.kind} event cannot have a write`);
      }
      if (e.kind !== "finish" && Object.hasOwn(e.patch, "final")) {
        throw new Error("Early final result before finish event");
      }
      if (
        e.kind === "finish" &&
        (!Object.hasOwn(e.patch, "final") || e.patch.final === undefined)
      ) {
        throw new Error("Missing final result on finish event");
      }
      if (e.target) {
        const { field, slot } = e.target;
        if (!Object.hasOwn(e.patch, field)) {
          throw new Error("Target field missing from patch");
        }
        const v = e.patch[field];
        if (
          slot !== undefined &&
          (!Number.isSafeInteger(slot) ||
            slot < 0 ||
            !(Array.isArray(v) || typeof v === "string") ||
            slot >= v.length)
        ) {
          throw new Error("Invalid target slot");
        }
      }
      let scope = prev?.scope ?? root;
      if (e.kind === "call") {
        if (e.frame === 0 || this.#calls.has(e.frame)) {
          throw new Error("Duplicate or reserved frame ID");
        }
        this.#calls.add(e.frame);
        scope = { id: e.frame, parent: scope };
      } else {
        if (e.frame !== scope.id) {
          throw new Error("Event belongs to an inactive frame");
        }
        if (e.kind === "return") {
          if (!scope.parent) throw new Error("Unmatched helper return");
          scope = scope.parent;
        }
      }
      if (e.kind === "finish") {
        if (scope.id !== 0) {
          throw new Error("A helper cannot finish the entire trace");
        }
        if (!this.#stream.next().done) {
          throw new Error("Event after terminal finish");
        }
      }
      const prior = prev?.state ?? empty;
      const state = keys.length ? Object.freeze({ ...prior, ...e.patch }) : prior;
      const entry: Entry = { e, state, scope };
      this.#history.push(entry);
      return entry;
    } catch (cause) {
      // Latch the failure so every retry stops at the exact same boundary.
      this.#failure = cause instanceof Error ? cause : new Error(String(cause));
      throw this.#failure;
    }
  }

  #publish(pos: number): boolean {
    this.#pos = pos;
    this.#published = Math.max(this.#published, pos);
    this.#revision++;
    return true;
  }

  /**
   * Private cancellable scan. Advances a local cursor and only publishes on a
   * complete stop. Any newer navigation invalidates the unfinished scan.
   */
  *scan(cmd: Command): Generator<void, boolean, unknown> {
    const rev = ++this.#revision;
    const frame = this.activeFrame;
    let pos = this.#pos;

    if (cmd.kind === "back") {
      while (pos > 0 && rev === this.#revision) {
        --pos;
        if (pos === 0 || visible(this.#history[pos - 1].e, cmd.view)) {
          return this.#publish(pos);
        }
        yield;
      }
      return false;
    }

    if (this.finished) return false;

    while (rev === this.#revision) {
      const { e } = this.#get(pos++);
      if (rev !== this.#revision) return false;
      let stop = e.kind === "finish";
      switch (cmd.kind) {
        case "next":
          stop = visible(e, cmd.view);
          break;
        case "decision":
          stop ||= e.kind === "test";
          break;
        case "over":
          stop ||=
            this.current?.kind === "call"
              ? e.kind === "return" && e.frame === frame
              : visible(e, "essential");
          break;
        case "out":
          stop ||= e.kind === "return" && e.frame === frame;
          break;
      }
      if (stop) return this.#publish(pos);
      yield;
    }
    return false;
  }

  /** Synchronous shortcut for small fixtures. Use Player.once for UI actions. */
  move(cmd: Command): boolean {
    const s = this.scan(cmd);
    for (;;) {
      const x = s.next();
      if (x.done) return x.value;
    }
  }

  step(): boolean {
    return this.next("full");
  }

  rewind(): boolean {
    return this.back("full");
  }

  next(view: View = "essential"): boolean {
    return this.move({ kind: "next", view });
  }

  back(view: View = "essential"): boolean {
    return this.move({ kind: "back", view });
  }

  seek(pos: number): void {
    if (!Number.isSafeInteger(pos) || pos < 0 || pos > this.#published) {
      throw new RangeError("Unknown trace position");
    }
    this.#publish(pos);
  }
}

export type RenderFn = (s: Snapshot) => void;
export type FailFn = (cause: Error) => void;

/**
 * One scheduler per workspace. Delivers an immutable Snapshot (never the live
 * mutable Replay). Invalidates stale callbacks by both ticket and revision.
 */
export class Player {
  #ticket = 0;
  #timer?: ReturnType<typeof setTimeout>;

  pause(): void {
    this.#ticket++;
    if (this.#timer !== undefined) clearTimeout(this.#timer);
    this.#timer = undefined;
  }

  play(run: Replay, view: View, delayMs: number, render: RenderFn, fail?: FailFn): void {
    this.#start(run, { kind: "next", view }, delayMs, render, fail);
  }

  once(run: Replay, cmd: Command, render: RenderFn, fail?: FailFn): void {
    this.#start(run, cmd, undefined, render, fail);
  }

  #start(
    run: Replay,
    cmd: Command,
    delay: number | undefined,
    render: RenderFn,
    fail?: FailFn
  ): void {
    this.pause();
    const ticket = this.#ticket;
    let revision = run.revision;
    let pending = run.scan(cmd);
    const active = () => ticket === this.#ticket && revision === run.revision;

    const pump = () => {
      if (!active()) return;
      this.#timer = undefined;
      try {
        const start = performance.now();
        do {
          const result = pending.next();
          revision = run.revision;
          if (ticket !== this.#ticket) return;
          if (result.done) {
            if (!result.value) return;
            render(run.snapshot());
            if (delay !== undefined && active() && !run.finished) {
              pending = run.scan(cmd);
              this.#timer = setTimeout(pump, delay);
            }
            return;
          }
        } while (performance.now() - start < 6);
        if (active()) this.#timer = setTimeout(pump, 0);
      } catch (err) {
        if (ticket !== this.#ticket) return;
        this.pause();
        if (!fail) throw err;
        fail(err instanceof Error ? err : new Error(String(err)));
      }
    };

    this.#timer = setTimeout(pump, 0);
  }
}
