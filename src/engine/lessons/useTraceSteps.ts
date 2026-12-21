"use client";

import { useEffect, useMemo, useState } from "react";
import type { ApproachDefinition, SimulationStep } from "../types";

type Result = { steps: SimulationStep[]; traceError: string | null };
const failure = (e: unknown): Result => ({
  steps: [],
  traceError: e instanceof Error ? e.message : "Check the input and try again.",
});

// Complete the next trace off the playback cursor. No old steps leak into a new input.
// Yield to the browser every few milliseconds and discard canceled iterators.
export function useTraceSteps(approach: ApproachDefinition | null, input: Record<string, unknown>) {
  const job = useMemo(() => {
    if (!approach) return { steps: [], traceError: null };
    if (approach.stream) return { stream: approach.stream, input };
    try {
      return { steps: approach.simulate(input), traceError: null };
    } catch (e) {
      return failure(e);
    }
  }, [approach, input]);
  const [run, setRun] = useState<{ job: typeof job; result: Result } | null>(null);
  useEffect(() => {
    if (!("stream" in job) || !job.stream) return;
    const iterator = job.stream(job.input);
    const steps: SimulationStep[] = [];
    let timer: number;
    function advance() {
      try {
        const until = performance.now() + 7;
        do {
          const next = iterator.next();
          if (next.done) {
            setRun({ job, result: { steps, traceError: null } });
            return;
          }
          steps.push(next.value);
        } while (performance.now() < until);
        timer = window.setTimeout(advance, 0);
      } catch (e) {
        setRun({ job, result: failure(e) });
      }
    }
    timer = window.setTimeout(advance, 0);
    return () => {
      window.clearTimeout(timer);
      iterator.return(undefined);
    };
  }, [job]);
  if ("steps" in job && job.steps) return { ...job, pending: false };
  if (run?.job === job) return { ...run.result, pending: false };
  return { steps: [] as SimulationStep[], traceError: null, pending: true };
}
