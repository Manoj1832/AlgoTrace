"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/utils/cn";

export const MIN_ZOOM = 0.5;
export const MAX_ZOOM = 2.5;
export const ZOOM_STEP = 0.15;

export interface ZoomTransform {
  scale: number;
  tx: number;
  ty: number;
}

const DEFAULT_TRANSFORM: ZoomTransform = { scale: 1, tx: 0, ty: 0 };

function clampZoom(value: number): number {
  const clamped = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, value));
  if (Math.abs(clamped - 1) < 0.025) return 1;
  return Math.round(clamped * 100) / 100;
}

export function ZoomControls({
  scale,
  onZoomIn,
  onZoomOut,
  onReset,
  hint,
  className,
}: {
  scale: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
  hint?: string;
  className?: string;
}) {
  const pct = Math.round(scale * 100);
  return (
    <div
      role="group"
      aria-label="Zoom controls"
      title={hint ?? "Zoom with mouse wheel (Ctrl+wheel on scrollable panes) or buttons"}
      className={cn(
        "inline-flex items-center overflow-hidden rounded-[8px] border-[1.3px] border-[var(--stroke-2)] bg-[var(--bg-elevated)] text-[var(--ink)]",
        className
      )}
      style={{ boxShadow: "0 1.5px 0 var(--drop-2)" }}
    >
      <button
        type="button"
        onClick={onZoomOut}
        disabled={scale <= MIN_ZOOM}
        aria-label="Zoom out"
        title="Zoom out"
        className="grid h-6 w-6 cursor-pointer place-items-center transition-colors hover:bg-[var(--bg-hover)] disabled:cursor-default disabled:opacity-40"
      >
        <Minus className="h-3 w-3" />
      </button>
      <button
        type="button"
        onClick={onReset}
        aria-label={`Reset zoom (${pct}%)`}
        title="Click to reset zoom to 100%"
        className="h-6 min-w-[42px] cursor-pointer border-x border-[var(--line-strong)] px-1 font-mono text-[10px] font-bold tabular-nums transition-colors hover:bg-[var(--bg-hover)]"
      >
        {pct}%
      </button>
      <button
        type="button"
        onClick={onZoomIn}
        disabled={scale >= MAX_ZOOM}
        aria-label="Zoom in"
        title="Zoom in"
        className="grid h-6 w-6 cursor-pointer place-items-center transition-colors hover:bg-[var(--bg-hover)] disabled:cursor-default disabled:opacity-40"
      >
        <Plus className="h-3 w-3" />
      </button>
    </div>
  );
}

/**
 * Interactive cursor-anchored zoom + drag-to-pan canvas for diagrams and stages.
 * - wheelMode="always": plain wheel zooms directly at mouse cursor (great for fixed SVG stages)
 * - wheelMode="smart": Ctrl/Cmd+wheel always zooms; plain wheel zooms when the stage does not overflow vertically
 * - wheelMode="ctrl": only Ctrl/Cmd+wheel zooms (preserves natural vertical scrolling)
 */
export function ZoomStage({
  children,
  wheelMode = "smart",
  allowDoubleClickReset = true,
  className,
  contentClassName,
  controlsClassName,
  hint,
}: {
  children: ReactNode;
  wheelMode?: "always" | "smart" | "ctrl";
  allowDoubleClickReset?: boolean;
  className?: string;
  contentClassName?: string;
  controlsClassName?: string;
  hint?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<ZoomTransform>(DEFAULT_TRANSFORM);
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef<{ startX: number; startY: number; origTx: number; origTy: number } | null>(null);

  const zoomAt = useCallback((nextScaleRaw: number, clientX?: number, clientY?: number) => {
    const el = containerRef.current;
    setView((prev) => {
      const next = clampZoom(nextScaleRaw);
      if (next <= 1) return { scale: next, tx: 0, ty: 0 };
      if (!el || clientX === undefined || clientY === undefined) {
        const ratio = next / prev.scale;
        return { scale: next, tx: prev.tx * ratio, ty: prev.ty * ratio };
      }
      const rect = el.getBoundingClientRect();
      const relX = clientX - rect.left - rect.width / 2;
      const relY = clientY - rect.top - rect.height / 2;
      const ratio = next / prev.scale;
      return {
        scale: next,
        tx: relX - (relX - prev.tx) * ratio,
        ty: relY - (relY - prev.ty) * ratio,
      };
    });
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      const isPinch = e.ctrlKey || e.metaKey;
      const overflows = el.scrollHeight > el.clientHeight + 4 || el.scrollWidth > el.clientWidth + 4;
      const shouldZoom =
        wheelMode === "always" ||
        isPinch ||
        (wheelMode === "smart" && !overflows);
      if (!shouldZoom) return;
      e.preventDefault();
      e.stopPropagation();
      const factor = Math.exp(-e.deltaY * (isPinch ? 0.004 : 0.0018));
      zoomAt(view.scale * factor, e.clientX, e.clientY);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [wheelMode, view.scale, zoomAt]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (view.scale <= 1 || e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest("button, a, input, select, textarea, [role='button']")) return;
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origTx: view.tx,
      origTy: view.ty,
    };
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    setView((prev) => ({ ...prev, tx: drag.origTx + dx, ty: drag.origTy + dy }));
  };

  const handlePointerUp = () => {
    dragRef.current = null;
    setDragging(false);
  };

  const reset = useCallback(() => setView(DEFAULT_TRANSFORM), []);

  return (
    <div className={cn("relative flex min-h-0 flex-1 flex-col overflow-hidden", className)}>
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onDoubleClick={(e) => {
          if (!allowDoubleClickReset) return;
          const target = e.target as HTMLElement | null;
          if (target?.closest("button, a, input, select, textarea")) return;
          reset();
        }}
        className={cn(
          "min-h-0 flex-1",
          view.scale > 1 ? "overflow-hidden" : "overflow-y-auto",
          view.scale > 1 && (dragging ? "cursor-grabbing select-none" : "cursor-grab")
        )}
      >
        <div
          className={cn("min-h-full w-full", contentClassName)}
          style={{
            transform:
              view.scale === 1 && view.tx === 0 && view.ty === 0
                ? undefined
                : `translate(${view.tx}px, ${view.ty}px) scale(${view.scale})`,
            transformOrigin: "center center",
            transition: dragging ? undefined : "transform 90ms ease-out",
          }}
        >
          {children}
        </div>
      </div>

      <ZoomControls
        scale={view.scale}
        onZoomIn={() => zoomAt(view.scale + ZOOM_STEP)}
        onZoomOut={() => zoomAt(view.scale - ZOOM_STEP)}
        onReset={reset}
        hint={hint}
        className={cn("absolute right-2.5 bottom-2.5 z-20", controlsClassName)}
      />
    </div>
  );
}
