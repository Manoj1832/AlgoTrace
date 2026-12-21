"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { SimulationStep } from "@/engine/types";
import type { View } from "@/engine/core/TraceEngine";
import {
  findNextDecision,
  findNextInView,
  findNextOutput,
  findPrevInView,
  findStepOut,
  findStepOver,
  isVisibleInView,
} from "@/engine/core/stepViewFilter";
import { findNextIterationStep } from "@/engine/simulation/helpers";

export const PLAYBACK_SPEEDS = [0.25, 0.5, 1, 2, 4] as const;
export type PlaybackSpeed = (typeof PLAYBACK_SPEEDS)[number];

export function usePlayback(steps: SimulationStep[], enabled = true) {
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);
  const [view, setView] = useState<View>("essential");

  // Ticketed cancellable scheduler token (invalidates stale callbacks immediately)
  const tokenRef = useRef(0);
  const timerRef = useRef<number | undefined>(undefined);

  const cancelTimer = useCallback(() => {
    tokenRef.current += 1;
    if (timerRef.current !== undefined) {
      window.clearTimeout(timerRef.current);
      timerRef.current = undefined;
    }
  }, []);

  const totalSteps = steps.length;
  const maxIndex = Math.max(0, totalSteps - 1);
  const safeIndex = Math.min(stepIndex, maxIndex);

  const pause = useCallback(() => {
    cancelTimer();
    setIsPlaying(false);
  }, [cancelTimer]);

  const next = useCallback(() => {
    pause();
    setStepIndex((i) => findNextInView(steps, i, view));
  }, [pause, steps, view]);

  const prev = useCallback(() => {
    pause();
    setStepIndex((i) => findPrevInView(steps, i, view));
  }, [pause, steps, view]);

  const stepInto = useCallback(() => {
    pause();
    setStepIndex((i) => Math.min(maxIndex, i + 1));
  }, [pause, maxIndex]);

  const stepOver = useCallback(() => {
    pause();
    setStepIndex((i) => findStepOver(steps, i));
  }, [pause, steps]);

  const stepOut = useCallback(() => {
    pause();
    setStepIndex((i) => findStepOut(steps, i));
  }, [pause, steps]);

  const restart = useCallback(() => {
    pause();
    setStepIndex(0);
  }, [pause]);

  const jumpTo = useCallback(
    (index: number) => {
      pause();
      setStepIndex(Math.max(0, Math.min(maxIndex, index)));
    },
    [pause, maxIndex]
  );

  const jumpNextIteration = useCallback(() => {
    pause();
    setStepIndex((i) => findNextIterationStep(steps, i));
  }, [pause, steps]);

  const jumpNextDecision = useCallback(() => {
    pause();
    setStepIndex((i) => findNextDecision(steps, i));
  }, [pause, steps]);

  const jumpNextOutput = useCallback(() => {
    pause();
    setStepIndex((i) => findNextOutput(steps, i));
  }, [pause, steps]);

  const jumpEnd = useCallback(() => {
    pause();
    setStepIndex(maxIndex);
  }, [pause, maxIndex]);

  const togglePlay = useCallback(() => {
    setIsPlaying((playing) => {
      if (playing) {
        cancelTimer();
        return false;
      }
      if (safeIndex >= maxIndex) {
        setStepIndex(0);
      }
      return true;
    });
  }, [cancelTimer, safeIndex, maxIndex]);

  // Ticketed cancellable playback loop
  const effectivePlaying = isPlaying && safeIndex < maxIndex && totalSteps > 0;

  useEffect(() => {
    if (!effectivePlaying) return;
    const ticket = ++tokenRef.current;
    const baseMs = 900;
    const intervalMs = Math.max(70, Math.round(baseMs / speed));
    timerRef.current = window.setTimeout(() => {
      if (ticket !== tokenRef.current) return;
      setStepIndex((i) => {
        const nxt = findNextInView(steps, i, view);
        if (nxt >= maxIndex) {
          cancelTimer();
          setIsPlaying(false);
          return maxIndex;
        }
        return nxt;
      });
    }, intervalMs);
    return () => {
      if (timerRef.current !== undefined) {
        window.clearTimeout(timerRef.current);
        timerRef.current = undefined;
      }
    };
  }, [effectivePlaying, safeIndex, maxIndex, speed, steps, view, cancelTimer]);

  // Cancel any pending callback on unmount (run changes also clean up via playback effect above)
  useEffect(() => {
    return () => cancelTimer();
  }, [cancelTimer]);

  // Keyboard shortcuts: Right/Left arrow, Space, R
  useEffect(() => {
    if (!enabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prev();
      } else if (e.key === " ") {
        e.preventDefault();
        togglePlay();
      } else if (e.key === "r" || e.key === "R") {
        if (!e.metaKey && !e.ctrlKey && !e.altKey) {
          e.preventDefault();
          restart();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enabled, next, prev, togglePlay, restart]);

  const currentVisibleInView = isVisibleInView(steps, safeIndex, view);

  return {
    stepIndex: safeIndex,
    currentStep: steps[safeIndex] ?? null,
    previousStep: steps[safeIndex - 1] ?? null,
    totalSteps,
    isPlaying: effectivePlaying,
    speed,
    setSpeed,
    view,
    setView,
    currentVisibleInView,
    togglePlay,
    pause,
    next,
    prev,
    stepInto,
    stepOver,
    stepOut,
    restart,
    jumpTo,
    jumpNextIteration,
    jumpNextDecision,
    jumpNextOutput,
    jumpEnd,
    setIsPlaying,
  };
}
