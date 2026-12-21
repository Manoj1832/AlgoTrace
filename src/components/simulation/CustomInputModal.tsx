"use client";

import { useEffect, useState } from "react";
import { Play, X } from "lucide-react";
import type { InputFieldSpec } from "@/engine/types";
import { parseCharMatrix, parseNumberArray, parseTreeArray } from "@/utils/cn";

interface CustomInputModalProps {
  open: boolean;
  onClose: () => void;
  fields: InputFieldSpec[];
  currentInput: Record<string, unknown>;
  validate: (input: Record<string, unknown>) => string | null;
  onApply: (input: Record<string, unknown>) => void;
}

function serializeField(type: InputFieldSpec["type"], val: unknown): string {
  if (val === undefined || val === null) return "";
  if (type === "char-matrix" && Array.isArray(val)) {
    return (val as string[][]).map((r) => r.join("")).join("\n");
  }
  if (type === "json-matrix" || type === "number-array" || type === "tree" || type === "string-array") {
    return JSON.stringify(val);
  }
  return String(val);
}

export function CustomInputModal({
  open,
  onClose,
  fields,
  currentInput,
  validate,
  onApply,
}: CustomInputModalProps) {
  const [draft, setDraft] = useState<Record<string, string>>(() => {
    const out: Record<string, string> = {};
    for (const f of fields) {
      out[f.key] = serializeField(f.type, currentInput[f.key]);
    }
    return out;
  });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = () => {
    const parsed: Record<string, unknown> = {};
    for (const f of fields) {
      const raw = draft[f.key] ?? "";
      if (f.type === "number-array") {
        const arr = parseNumberArray(raw);
        if (arr === null) {
          setError(`${f.label}: enter comma-separated integers like [2, 7, 11, 15]`);
          return;
        }
        parsed[f.key] = arr;
      } else if (f.type === "tree") {
        const arr = parseTreeArray(raw);
        if (arr === null) {
          setError(`${f.label}: enter level-order values like [3, 9, 20, null, null, 15, 7]`);
          return;
        }
        parsed[f.key] = arr;
      } else if (f.type === "char-matrix") {
        const mat = parseCharMatrix(raw);
        if (mat === null) {
          setError(`${f.label}: rows must have equal length`);
          return;
        }
        parsed[f.key] = mat;
      } else if (f.type === "json-matrix") {
        try {
          const value: unknown = JSON.parse(raw);
          if (!Array.isArray(value) || !value.every(Array.isArray)) throw new Error();
          parsed[f.key] = value;
        } catch {
          setError("Enter a JSON array of rows, for example [[1,2],[3,4]].");
          return;
        }
      } else if (f.type === "string-array") {
        try {
          const arr = JSON.parse(raw);
          if (!Array.isArray(arr) || !arr.every((x) => typeof x === "string")) {
            setError(`${f.label}: enter a JSON string array like ["flower","flow","fl"]`);
            return;
          }
          parsed[f.key] = arr;
        } catch {
          setError(`${f.label}: enter a valid JSON string array like ["flower","flow","fl"]`);
          return;
        }
      } else if (f.type === "number") {
        const num = Number(raw.trim());
        if (raw.trim() === "" || !Number.isSafeInteger(num)) {
          setError(`${f.label}: enter a whole number`);
          return;
        }
        parsed[f.key] = num;
      } else if (f.type === "boolean") {
        parsed[f.key] = raw.trim().toLowerCase() === "true";
      } else {
        parsed[f.key] = raw;
      }
    }

    const validationError = validate(parsed);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    onApply(parsed);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-md rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-xl">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-2.5">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Custom Input
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-[var(--text-muted)] hover:bg-[var(--bg-hover)]"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 p-4">
          {fields.map((f) => (
            <div key={f.key} className="space-y-1">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                {f.label}
              </label>
              {f.type === "char-matrix" || f.type === "json-matrix" ? (
                <textarea
                  rows={4}
                  value={draft[f.key] ?? ""}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, [f.key]: e.target.value }))
                  }
                  placeholder={f.placeholder}
                  className="w-full rounded border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-1.5 font-mono text-xs text-[var(--text-primary)] focus:border-[var(--hl-blue)] focus:outline-none"
                />
              ) : (
                <input
                  type="text"
                  value={draft[f.key] ?? ""}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, [f.key]: e.target.value }))
                  }
                  placeholder={f.placeholder}
                  className="w-full rounded border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-1.5 font-mono text-xs text-[var(--text-primary)] focus:border-[var(--hl-blue)] focus:outline-none"
                />
              )}
              {f.helper && (
                <p className="text-[11px] text-[var(--text-muted)]">{f.helper}</p>
              )}
            </div>
          ))}

          {error && (
            <div className="rounded border border-[var(--hl-red)] bg-[var(--hl-red-bg)] px-2.5 py-1.5 text-xs text-[var(--hl-red)]">
              {error}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[var(--border-subtle)] px-4 py-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-[var(--border-subtle)] px-3 py-1 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="inline-flex items-center gap-1.5 rounded border border-[var(--hl-blue)] bg-[var(--hl-blue-bg)] px-3 py-1 text-xs font-medium text-[var(--hl-blue)] hover:opacity-90"
          >
            <Play className="h-3 w-3" />
            Run Simulation
          </button>
        </div>
      </div>
    </div>
  );
}
