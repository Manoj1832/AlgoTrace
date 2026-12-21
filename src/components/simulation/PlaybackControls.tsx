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
import { Button } from "@astryxdesign/core/Button";
import { Slider } from "@astryxdesign/core/Slider";
import type { View } from "@/engine/core/TraceEngine";
import { PLAYBACK_SPEEDS, type PlaybackSpeed } from "@/engine/playback/usePlayback";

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
      {/* Astryx Slider timeline */}
      {!compact && (
        <div className="flex items-center gap-3 px-0.5">
          <div className="flex-1">
            <Slider
              label="Simulation timeline"
              isLabelHidden
              min={0}
              max={maxIndex}
              step={1}
              value={stepIndex}
              isDisabled={totalSteps <= 1}
              valueDisplay="none"
              onChange={(val: number | [number, number]) => {
                if (typeof val === "number") onJumpTo(val);
              }}
            />
          </div>
          <span className="shrink-0 font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
            {totalSteps > 0 ? `${stepIndex + 1}/${totalSteps}` : "0/0"}
          </span>
        </div>
      )}

      {/* Main controls row */}
      <div className="relative flex flex-wrap items-center justify-center gap-1.5">
        {!compact && (
          <Button
            label="Reset"
            variant="secondary"
            size="sm"
            icon={<RotateCcw className="h-3.5 w-3.5" />}
            tooltip="Restart (R)"
            onClick={onRestart}
          />
        )}

        <Button
          label="Previous"
          variant="secondary"
          size="sm"
          isIconOnly={compact}
          isDisabled={stepIndex <= 0}
          icon={<ChevronLeft className="h-3.5 w-3.5" />}
          tooltip="Previous step (←)"
          onClick={onPrev}
        />

        <Button
          label={isPlaying ? "Pause" : "Play"}
          variant="primary"
          size="sm"
          isIconOnly={compact}
          icon={
            isPlaying ? (
              <Pause className="h-3.5 w-3.5 fill-current" />
            ) : (
              <Play className="h-3.5 w-3.5 fill-current" />
            )
          }
          tooltip="Play / Pause (Space)"
          onClick={onTogglePlay}
        />

        <Button
          label="Next"
          variant="secondary"
          size="sm"
          isIconOnly={compact}
          isDisabled={stepIndex >= maxIndex}
          endContent={!compact ? <ChevronRight className="h-3.5 w-3.5" /> : undefined}
          icon={compact ? <ChevronRight className="h-3.5 w-3.5" /> : undefined}
          tooltip="Next step (→)"
          onClick={onNext}
        />

        <select
          id="playback-speed"
          name="playbackSpeed"
          value={speed}
          onChange={(e) => onSpeedChange(Number(e.target.value) as PlaybackSpeed)}
          aria-label="Animation speed"
          className="h-8 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 font-mono text-xs font-medium text-[var(--text-secondary)]"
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
            className="ml-1 inline-flex items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-0.5"
          >
            {VIEW_LABELS.map((v) => (
              <button
                key={v.id}
                type="button"
                title={v.title}
                onClick={() => onViewChange(v.id)}
                className={`rounded px-2 py-0.5 text-[11px] font-medium transition-colors ${
                  view === v.id
                    ? "bg-[var(--bg-surface)] font-semibold text-[var(--accent)] shadow-2xs"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
        )}

        {/* Compact Step / Jump menu (Step Into, Step Over, Step Out, Next Decision, Next Output) */}
        {!compact && (
          <div className="relative">
            <Button
              label="More step actions"
              variant="secondary"
              size="sm"
              isIconOnly
              tooltip="Step Into / Over / Out & Jumps"
              icon={<MoreHorizontal className="h-3.5 w-3.5" />}
              onClick={() => setMenuOpen((o) => !o)}
            />
            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 bottom-9 z-40 w-44 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] py-1 shadow-md"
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
                      className="flex w-full items-center px-3 py-1.5 text-left text-xs text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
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
