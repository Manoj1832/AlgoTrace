"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { SimulationStep, VisualizerType } from "@/engine/types";
import { ArrayVisualizer } from "./ArrayVisualizer";
import { HashMapVisualizer } from "./HashMapVisualizer";
import { StackVisualizer } from "./StackVisualizer";
import { QueueVisualizer } from "./QueueVisualizer";
import { LinkedListVisualizer } from "./LinkedListVisualizer";
import { ListDiagram } from "./ListView";
import { TreeVisualizer } from "./TreeVisualizer";
import { MatrixVisualizer, type DPChoice, type MatrixArrow } from "./MatrixVisualizer";
import { GraphVisualizer, type GraphEdge, type GraphNode } from "./GraphVisualizer";
import { HeapVisualizer } from "./HeapVisualizer";
import { CircularRouteVisualizer } from "./CircularRouteVisualizer";
import { WaterBarsVisualizer, type WaterBarsData } from "./WaterBarsVisualizer";
import { StaircaseVisualizer, type StaircaseData } from "./StaircaseVisualizer";
import { HouseRowVisualizer, type HouseRowData } from "./HouseRowVisualizer";
import { IntervalTimelineVisualizer, type IntervalTimelineData } from "./IntervalTimelineVisualizer";
import { RecursionTreeVisualizer } from "./RecursionTreeVisualizer";
import { DPVisualizer } from "./DPVisualizer";
import { StringTraceVisualizer } from "./StringTraceVisualizer";
import type { SeqChange } from "@/engine/simulation/trace";
import { ColorLegend } from "./Legend";
import type { StringTraceView } from "@/engine/simulation/stringPrograms";

interface VisualizerHostProps {
  type: VisualizerType;
  step: SimulationStep;
}

/**
 * Renders primary structure and any companion structures (HashMap, Stack, Queue)
 * side-by-side in a compact responsive grid so updates stay visible together
 * without vertical scrolling.
 */
export function VisualizerHost({ type, step }: VisualizerHostProps) {
  const ds = step.dataStructures;
  if (ds.listView) return <ListDiagram step={step} />;

  // Dedicated instrumented string trace view (indexed rows, half-open ranges,
  // boundary markers, aligned comparisons, word lists, and gap highlights).
  if (typeof ds.stringTrace === "object" && ds.stringTrace !== null) {
    return (
      <div className="space-y-2">
        <StringTraceVisualizer view={ds.stringTrace as StringTraceView} step={step} />
        <ColorLegend />
      </div>
    );
  }

  const hasMap =
    typeof ds.map === "object" && ds.map !== null && !Array.isArray(ds.map);
  const hasStack = Array.isArray(ds.stack);
  const hasQueue = Array.isArray(ds.queue);
  const hasCompanion = hasMap || hasStack || hasQueue;

  // Detect live answer array or string declared by the algorithm.
  // Never spoil scalar final answers before the RETURN / output step!
  const rawAns =
    ds.ans !== undefined
      ? ds.ans
      : ds.res !== undefined
        ? ds.res
        : step.isOutputStep && step.output !== undefined
          ? step.output
          : step.isOutputStep && step.variables.result !== undefined
            ? step.variables.result
            : undefined;
  const hasAns =
    rawAns !== undefined &&
    rawAns !== null &&
    (Array.isArray(rawAns) || typeof rawAns === "string" || typeof rawAns === "number" || typeof rawAns === "boolean");
  const ansLabel =
    typeof ds.ansLabel === "string"
      ? ds.ansLabel
      : Array.isArray(rawAns)
        ? "ans[]"
        : typeof rawAns === "string"
          ? 'ans ""'
          : "ans";

  const primaryBlock = (
    <>
      {(type === "array" ||
        type === "two-pointers" ||
        type === "sliding-window" ||
        type === "binary-search" ||
        type === "kadane" ||
        type === "hashmap") &&
        Array.isArray(ds.array) && (
          <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5">
            <ArrayVisualizer
              values={ds.array as (number | string)[]}
              highlights={step.highlights}
              pointers={step.pointers}
              windowRange={
                Array.isArray(ds.windowRange)
                  ? (ds.windowRange as [number, number])
                  : null
              }
              label={typeof ds.arrayLabel === "string" ? ds.arrayLabel : "array"}
            />
          </div>
        )}

      {type === "stack" && Array.isArray(ds.chars) && (
        <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5">
          <ArrayVisualizer
            values={ds.chars as string[]}
            highlights={step.highlights}
            pointers={step.pointers}
            label="input"
          />
        </div>
      )}

      {type === "linked-list" && Array.isArray(ds.nodes) && (
        <div className="space-y-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5">
          <div>
            <div className="mb-1 flex items-center justify-between px-1 text-[11px] text-[var(--text-secondary)]">
              <span className="font-mono font-medium">
                {typeof ds.listTitle === "string" ? ds.listTitle : "Linked List"}
              </span>
              <span className="font-mono tabular-nums text-[var(--text-muted)]">
                {(ds.nodes as unknown[]).length} nodes
              </span>
            </div>
            <LinkedListVisualizer
              values={ds.nodes as (number | string)[]}
              cyclePos={typeof ds.cyclePos === "number" ? ds.cyclePos : -1}
              pointers={step.pointers}
              highlights={step.highlights}
            />
          </div>

          {/* Additional linked lists (e.g., l2, less/greater, k lists, merged output) */}
          {Array.isArray(ds.extraLists) &&
            (ds.extraLists as { title: string; nodes: (number | string)[]; pointers?: Record<string, number | string> }[]).map(
              (extra, idx) => (
                <div
                  key={idx}
                  className="border-t border-[var(--border-subtle)] pt-2"
                >
                  <div className="mb-1 flex items-center justify-between px-1 text-[11px] text-[var(--text-secondary)]">
                    <span className="font-mono font-medium">{extra.title}</span>
                    <span className="font-mono tabular-nums text-[var(--text-muted)]">
                      {extra.nodes.length} nodes
                    </span>
                  </div>
                  <LinkedListVisualizer
                    values={extra.nodes}
                    cyclePos={-1}
                    pointers={extra.pointers ?? {}}
                    highlights={[]}
                  />
                </div>
              )
            )}
        </div>
      )}

      {type === "tree" && Array.isArray(ds.tree) && (
        <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5">
          <TreeVisualizer
            nodes={ds.tree as (number | string | null)[]}
            highlights={step.highlights}
            nodeBadges={
              (ds.nodeBadges as Record<number, string> | undefined) ?? {}
            }
          />
        </div>
      )}

      {typeof ds.graph === "object" && ds.graph !== null && (
        <GraphVisualizer
          nodes={(ds.graph as { nodes?: GraphNode[] }).nodes ?? []}
          edges={(ds.graph as { edges?: GraphEdge[] }).edges ?? []}
          highlights={step.highlights}
          title={typeof ds.graphTitle === "string" ? ds.graphTitle : "Graph"}
        />
      )}

      {(type === "matrix" || type === "graph" || type === "dp") && Array.isArray(ds.grid) && (
        <div
          className={
            Array.isArray(ds.inputGrid)
              ? "grid grid-cols-1 items-start gap-2 md:grid-cols-2"
              : ""
          }
        >
          {Array.isArray(ds.inputGrid) && (
            <MatrixVisualizer
              grid={ds.inputGrid as (string | number)[][]}
              highlights={step.highlights}
              highlightTarget="inputCell"
              title={typeof ds.inputGridTitle === "string" ? ds.inputGridTitle : "Input Matrix"}
              rowLabels={Array.isArray(ds.inputRowLabels) ? (ds.inputRowLabels as string[]) : undefined}
              colLabels={Array.isArray(ds.inputColLabels) ? (ds.inputColLabels as string[]) : undefined}
            />
          )}
          <MatrixVisualizer
            grid={ds.grid as (string | number)[][]}
            highlights={step.highlights}
            title={typeof ds.gridTitle === "string" ? ds.gridTitle : "Grid"}
            trail={Array.isArray(ds.trail) ? (ds.trail as string[]) : undefined}
            hasChoices={Array.isArray(ds.dpChoices) && ds.dpChoices.length > 0}
            arrows={Array.isArray(ds.arrows) ? (ds.arrows as MatrixArrow[]) : []}
            rowLabels={Array.isArray(ds.rowLabels) ? (ds.rowLabels as string[]) : undefined}
            colLabels={Array.isArray(ds.colLabels) ? (ds.colLabels as string[]) : undefined}
            formula={typeof ds.formula === "string" ? ds.formula : undefined}
          />
        </div>
      )}

      {Array.isArray(ds.dpChoices) && (ds.dpChoices as DPChoice[]).length > 0 && (
        <div
          className="flex flex-wrap items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-2"
          aria-label="DP transition choices"
        >
          <span className="mr-1 shrink-0 font-mono text-[10px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
            Options
          </span>
          {(ds.dpChoices as DPChoice[]).map((ch, idx) => {
            const cls =
              ch.status === "chosen"
                ? "border-[var(--hl-green)] bg-[var(--hl-green-bg)] text-[var(--hl-green)]"
                : ch.status === "added"
                  ? "border-[var(--hl-blue)] bg-[var(--hl-blue-bg)] text-[var(--accent)]"
                  : ch.status === "blocked"
                    ? "border-[var(--hl-red)] bg-[var(--hl-red-bg)] text-[var(--hl-red)]"
                    : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)]";
            const badgeText =
              ch.status === "chosen"
                ? "CHOSEN"
                : ch.status === "added"
                  ? "ADD"
                  : ch.status === "blocked"
                    ? "SKIP/BLOCK"
                    : "SKIP";
            return (
              <div
                key={idx}
                className={`inline-flex items-center gap-1.5 rounded border px-2 py-1 font-mono text-[11px] ${cls}`}
                title={ch.detail}
              >
                <span className="text-[9px] font-bold tracking-wide opacity-90">{badgeText}</span>
                <span className="font-semibold text-[var(--text-primary)]">{ch.label}</span>
                <span className="tabular-nums">{ch.value}</span>
                {ch.detail && (
                  <span className="text-[10px] text-[var(--text-muted)]">({ch.detail})</span>
                )}
              </div>
            );
          })}
        </div>
      )}

      {Array.isArray(ds.heap) && (
        <HeapVisualizer
          items={ds.heap as (number | string)[]}
          highlights={step.highlights}
          title={typeof ds.heapTitle === "string" ? ds.heapTitle : "Binary Heap"}
        />
      )}

      {typeof ds.waterBars === "object" && ds.waterBars !== null && (
        <WaterBarsVisualizer {...(ds.waterBars as WaterBarsData)} />
      )}

      {typeof ds.circularRoute === "object" && ds.circularRoute !== null && (
        <CircularRouteVisualizer
          {...(ds.circularRoute as React.ComponentProps<typeof CircularRouteVisualizer>)}
        />
      )}

      {typeof ds.stairs === "object" && ds.stairs !== null && (
        <StaircaseVisualizer {...(ds.stairs as StaircaseData)} />
      )}

      {typeof ds.houses === "object" && ds.houses !== null && (
        <HouseRowVisualizer {...(ds.houses as HouseRowData)} />
      )}

      {typeof ds.timeline === "object" && ds.timeline !== null && (
        <IntervalTimelineVisualizer {...(ds.timeline as IntervalTimelineData)} />
      )}

      {Array.isArray(ds.dp) && (
        <DPVisualizer
          dp={ds.dp as (number | string | null)[]}
          highlights={step.highlights}
          formula={typeof ds.formula === "string" ? ds.formula : undefined}
          label={typeof ds.dpLabel === "string" ? ds.dpLabel : "dp[]"}
        />
      )}
    </>
  );

  const companionBlocks = (
    <div className="flex h-full flex-col gap-2">
      {hasMap && (
        <HashMapVisualizer
          entries={ds.map as Record<string, string | number>}
          highlights={step.highlights}
          title={
            typeof ds.mapTitle === "string" ? ds.mapTitle : "HashMap"
          }
        />
      )}
      {hasStack && (
        <StackVisualizer
          items={ds.stack as (string | number)[]}
          change={ds.stackChange as SeqChange | undefined}
          highlights={step.highlights}
          title={typeof ds.stackTitle === "string" ? ds.stackTitle : "Stack"}
        />
      )}
      {hasQueue && (
        <QueueVisualizer
          items={ds.queue as (string | number)[]}
          change={ds.queueChange as SeqChange | undefined}
          offset={Number(ds.queueOffset ?? 0)}
          highlights={step.highlights}
          title={typeof ds.queueTitle === "string" ? ds.queueTitle : "Queue"}
        />
      )}
    </div>
  );

  const calls = (step.callStack || step.recursionTree) && (
        <RecursionTreeVisualizer
          callStack={step.callStack}
          recursionTree={step.recursionTree}
          results={Array.isArray(ds.results) ? (ds.results as string[]) : []}
        />
      );

  return (
    <div className="space-y-2">
      {type === "tree" && calls}
      {hasCompanion ? (
        <div className="grid grid-cols-1 items-start gap-2 md:grid-cols-2">
          <div className="min-w-0">{primaryBlock}</div>
          <div className="min-w-0">{companionBlocks}</div>
        </div>
      ) : (
        primaryBlock
      )}

      {type !== "tree" && calls}

      {/* Live Output / ans array or string strip */}
      {hasAns && (
        <div className="flex flex-wrap items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2">
          <span className="shrink-0 font-mono text-[11px] font-semibold text-[var(--hl-green)]">
            {ansLabel} =
          </span>
          {Array.isArray(rawAns) ? (
            rawAns.length === 0 ? (
              <span className="font-mono text-xs text-[var(--text-muted)]">[]</span>
            ) : (
              <div className="flex flex-wrap items-center gap-1">
                <AnimatePresence mode="popLayout">
                  {rawAns.map((item, idx) => (
                    <motion.span
                      key={`${idx}-${JSON.stringify(item)}`}
                      layout
                      initial={{ opacity: 0, scale: 0.85, y: -4 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.85 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      className="inline-flex h-6 min-w-6 items-center justify-center rounded border border-[var(--hl-green)] bg-[var(--hl-green-bg)] px-2 font-mono text-xs font-semibold tabular-nums text-[var(--text-primary)]"
                    >
                      {typeof item === "object" ? JSON.stringify(item) : String(item)}
                    </motion.span>
                  ))}
                </AnimatePresence>
              </div>
            )
          ) : (
            <span className="rounded border border-[var(--hl-green)] bg-[var(--hl-green-bg)] px-2 py-0.5 font-mono text-xs font-semibold tabular-nums text-[var(--text-primary)]">
              {typeof rawAns === "string" ? `"${rawAns}"` : String(rawAns)}
            </span>
          )}
        </div>
      )}

      <ColorLegend />
    </div>
  );
}
