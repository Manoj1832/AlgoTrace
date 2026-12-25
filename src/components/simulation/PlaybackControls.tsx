"use client";

import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import type { View } from "@/engine/core/TraceEngine";
import { PLAYBACK_SPEEDS, type PlaybackSpeed } from "@/engine/playback/usePlayback";
import { cn } from "@/utils/cn";

interface PlaybackControlsProps {
  stepIndex: number;
  totalSteps: number;
  isPlaying: boolean;
  speed: PlaybackSpeed;
  view?: View;
  onViewChange?: (v: View) => void;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onRestart: () => void;
  onJumpTo: (index: number) => void;
  onJumpNextIteration?: () => void;
  onJumpNextDecision?: () => void;
  onJumpNextOutput?: () => void;
  onStepInto?: () => void;
  onStepOver?: () => void;
  onStepOut?: () => void;
  onJumpEnd?: () => void;
  onSpeedChange: (s: PlaybackSpeed) => void;
  compact?: boolean;
}

const VIEW_LABELS: { id: View; label: string; title: string }[] = [
  { id: "essential", label: "Essential", title: "Decisions, mutations, calls, returns & outputs" },
  { id: "full", label: "Full", title: "Every recorded operation" },
  { id: "output", label: "Output", title: "Only real output writes & final return" },
];

export function PlaybackControls({
  stepIndex,
  totalSteps,
  isPlaying,
  speed,
  view = "essential",
  onViewChange,
  onTogglePlay,
  onPrev,
  onNext,
  onRestart,
  onJumpTo,
  onJumpNextDecision,
  onJumpNextOutput,
  onStepInto,
  onStepOver,
  onStepOut,
  onSpeedChange,
  compact = false,
}: PlaybackControlsProps) {
  const maxIndex = Math.max(0, totalSteps - 1);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="space-y-2.5">
      {/* Tactile warm-paper timeline slider */}
      {!compact && (
        <div className="flex items-center gap-3 px-0.5">
          <input
            type="range"
            aria-label="Simulation timeline"
            min={0}
            max={maxIndex}
            step={1}
            value={stepIndex}
            disabled={totalSteps <= 1}
            onChange={(e) => onJumpTo(Number(e.target.value))}
            className="trace-slider flex-1 disabled:opacity-50"
          />
          <span className="shrink-0 font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
            {totalSteps > 0 ? `${stepIndex + 1}/${totalSteps}` : "0/0"}
          </span>
        </div>
      )}

      {/* Main controls row */}
      <div className="relative flex flex-wrap items-center justify-center gap-1.5">
        {!compact && (
          <button
            type="button"
            title="Restart (R)"
            aria-label="Reset"
            onClick={onRestart}
            className="dts-btn-ghost inline-flex h-8 cursor-pointer items-center gap-1.5 px-2.5 text-[11.5px]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        )}

        <button
          type="button"
          disabled={stepIndex <= 0}
          title="Previous step (←)"
          aria-label="Previous"
          onClick={onPrev}
          className={cn(
            "dts-btn-ghost inline-flex h-8 cursor-pointer items-center gap-1 text-[11.5px]",
            compact ? "w-8 justify-center px-0" : "px-2.5"
          )}
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          {!compact && <span>Previous</span>}
        </button>

        <button
          type="button"
          title="Play / Pause (Space)"
          aria-label={isPlaying ? "Pause" : "Play"}
          onClick={onTogglePlay}
          className={cn(
            "dts-btn-pop inline-flex h-8 cursor-pointer items-center gap-1.5 text-[12px]",
            compact ? "w-8 justify-center px-0" : "px-3.5"
          )}
        >
          {isPlaying ? (
            <Pause className="h-3.5 w-3.5 fill-current" />
          ) : (
            <Play className="h-3.5 w-3.5 fill-current" />
          )}
          {!compact && <span>{isPlaying ? "Pause" : "Play"}</span>}
        </button>

        <button
          type="button"
          disabled={stepIndex >= maxIndex}
          title="Next step (→)"
          aria-label="Next"
          onClick={onNext}
          className={cn(
            "dts-btn-ghost inline-flex h-8 cursor-pointer items-center gap-1 text-[11.5px]",
            compact ? "w-8 justify-center px-0" : "px-2.5"
          )}
        >
          {!compact && <span>Next</span>}
          <ChevronRight className="h-3.5 w-3.5" />
        </button>

        <select
          id="playback-speed"
          name="playbackSpeed"
          value={speed}
          onChange={(e) => onSpeedChange(Number(e.target.value) as PlaybackSpeed)}
          aria-label="Animation speed"
          className="dts-btn-ghost h-8 cursor-pointer px-2 font-mono text-[11.5px] focus:outline-none"
        >
          {PLAYBACK_SPEEDS.map((s) => (
            <option key={s} value={s}>
              {s}×
            </option>
          ))}
        </select>

        {/* Compact Essential | Full | Output view switcher */}
        {!compact && onViewChange && (
          <div
            role="group"
            aria-label="Playback view mode"
            className="ml-1 inline-flex items-center rounded-[8px] border-[1.3px] border-[var(--line-strong)] bg-[var(--paper-2)] p-0.5"
          >
            {VIEW_LABELS.map((v) => (
              <button
                key={v.id}
                type="button"
                title={v.title}
                onClick={() => onViewChange(v.id)}
                className={cn(
                  "cursor-pointer rounded-[6px] px-2 py-0.5 text-[11px] transition-colors",
                  view === v.id
                    ? "border border-[var(--stroke-2)] bg-[var(--green)] font-bold text-[var(--ink)] dark:text-[var(--green-3)]"
                    : "border border-transparent font-medium text-[var(--muted)] hover:text-[var(--ink)]"
                )}
              >
                {v.label}
              </button>
            ))}
          </div>
        )}

        {/* Compact Step / Jump menu (Step Into, Step Over, Step Out, Next Decision, Next Output) */}
        {!compact && (
          <div className="relative">
            <button
              type="button"
              title="Step Into / Over / Out & Jumps"
              aria-label="More step actions"
              onClick={() => setMenuOpen((o) => !o)}
              className="dts-btn-ghost grid h-8 w-8 cursor-pointer place-items-center"
            >
              <MoreHorizontal className="h-3.5 w-3.5" />
            </button>
            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 bottom-9 z-40 w-44 rounded-[10px] border-[1.3px] border-[var(--stroke)] bg-[var(--card)] py-1"
                style={{ boxShadow: "2px 3px 0 var(--drop)" }}
              >
                {[
                  { label: "Next decision", fn: onJumpNextDecision },
                  { label: "Next output", fn: onJumpNextOutput },
                  { label: "Step into (raw +1)", fn: onStepInto },
                  { label: "Step over", fn: onStepOver },
                  { label: "Step out", fn: onStepOut },
                ]
                  .filter((item) => item.fn)
                  .map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        item.fn?.();
                        setMenuOpen(false);
                      }}
                      className="flex w-full cursor-pointer items-center px-3 py-1.5 text-left text-xs font-medium text-[var(--ink)] hover:bg-[var(--bg-hover)]"
                    >
                      {item.label}
                    </button>
                  ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
