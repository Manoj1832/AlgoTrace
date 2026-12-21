"use client";

import { useMemo, useRef } from "react";
import {
  tableFeatures,
  useTable,
  type ColumnDef,
} from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import type { SimulationStep } from "@/engine/types";
import { cn } from "@/utils/cn";

interface DryRunTableProps {
  rows: SimulationStep[];
  columns: string[];
  activeStepIndex: number;
  onSelectStep: (stepId: number) => void;
}

const VIRTUALIZE_THRESHOLD = 80;
const ROW_HEIGHT = 28;
const features = tableFeatures({});

/**
 * Dry-run trace table powered by @tanstack/react-table v9 with automatic
 * @tanstack/react-virtual windowing for long traces (>80 rows).
 */
export function DryRunTable({
  rows,
  columns,
  activeStepIndex,
  onSelectStep,
}: DryRunTableProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const columnDefs = useMemo<ColumnDef<typeof features, SimulationStep>[]>(() => {
    const stepCol: ColumnDef<typeof features, SimulationStep> = {
      id: "__step",
      header: "Step",
      cell: ({ row }) => row.original.id + 1,
    };
    const dataCols: ColumnDef<typeof features, SimulationStep>[] = columns.map((col) => ({
      id: col,
      header: col,
      cell: ({ row }) => row.original.dryRun?.[col] ?? "—",
    }));
    return [stepCol, ...dataCols];
  }, [columns]);

  const table = useTable({
    features,
    data: rows,
    columns: columnDefs,
  });

  const tableRows = table.getRowModel().rows;
  const shouldVirtualize = tableRows.length > VIRTUALIZE_THRESHOLD;

  const virtualizer = useVirtualizer({
    count: shouldVirtualize ? tableRows.length : 0,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 10,
  });

  const renderHeader = () => (
    <thead className="sticky top-0 z-10 bg-[var(--bg-elevated)] text-[var(--text-secondary)]">
      {table.getHeaderGroups().map((hg) => (
        <tr key={hg.id}>
          {hg.headers.map((header) => (
            <th
              key={header.id}
              className="border-b border-[var(--border-subtle)] px-3 py-1.5 font-semibold"
            >
              {header.isPlaceholder ? null : <table.FlexRender header={header} />}
            </th>
          ))}
        </tr>
      ))}
    </thead>
  );

  const renderRow = (row: (typeof tableRows)[number]) => {
    const isActive = row.original.id === activeStepIndex;
    return (
      <tr
        key={row.id}
        data-active={isActive ? "true" : undefined}
        onClick={() => onSelectStep(row.original.id)}
        className={cn(
          "cursor-pointer border-b border-[var(--border-subtle)] last:border-b-0 transition-colors",
          isActive
            ? "bg-[var(--accent-tint)] font-semibold text-[var(--text-primary)]"
            : "hover:bg-[var(--bg-hover)] text-[var(--text-secondary)]"
        )}
      >
        {row.getAllCells().map((cell, idx) => (
          <td
            key={cell.id}
            className={cn("px-3 py-1.5", idx > 0 && "whitespace-nowrap")}
          >
            <table.FlexRender cell={cell} />
          </td>
        ))}
      </tr>
    );
  };

  if (!shouldVirtualize) {
    return (
      <div className="overflow-x-auto rounded-md border border-[var(--border-subtle)]">
        <table className="w-full border-collapse text-left font-mono text-xs tabular-nums">
          {renderHeader()}
          <tbody>{tableRows.map(renderRow)}</tbody>
        </table>
      </div>
    );
  }

  const virtualItems = virtualizer.getVirtualItems();
  const paddingTop = virtualItems.length > 0 ? virtualItems[0].start : 0;
  const paddingBottom =
    virtualItems.length > 0
      ? virtualizer.getTotalSize() - virtualItems[virtualItems.length - 1].end
      : 0;
  const colSpan = columnDefs.length;

  return (
    <div
      ref={scrollRef}
      className="max-h-72 overflow-auto rounded-md border border-[var(--border-subtle)]"
    >
      <table className="w-full border-collapse text-left font-mono text-xs tabular-nums">
        {renderHeader()}
        <tbody>
          {paddingTop > 0 && (
            <tr aria-hidden="true">
              <td colSpan={colSpan} style={{ height: paddingTop, padding: 0, border: 0 }} />
            </tr>
          )}
          {virtualItems.map((vi) => renderRow(tableRows[vi.index]))}
          {paddingBottom > 0 && (
            <tr aria-hidden="true">
              <td colSpan={colSpan} style={{ height: paddingBottom, padding: 0, border: 0 }} />
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
