import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatValue(val: unknown): string {
  if (val === undefined) return "undefined";
  if (val === null) return "null";
  if (typeof val === "string") return val;
  if (typeof val === "boolean" || typeof val === "number") return String(val);
  try {
    return JSON.stringify(val);
  } catch {
    return String(val);
  }
}

export function parseNumberArray(raw: string): number[] | null {
  const trimmed = raw.trim();
  if (trimmed === "" || trimmed === "[]") return [];
  const inner =
    trimmed.startsWith("[") && trimmed.endsWith("]")
      ? trimmed.slice(1, -1)
      : trimmed;
  if (inner.trim() === "") return [];
  const parts = inner.split(",").map((p) => p.trim());
  const nums: number[] = [];
  for (const p of parts) {
    if (p === "" || !/^-?\d+$/.test(p)) return null;
    nums.push(Number(p));
  }
  return nums;
}

export function parseTreeArray(raw: string): (number | null)[] | null {
  const trimmed = raw.trim();
  if (trimmed === "" || trimmed === "[]") return [];
  const inner =
    trimmed.startsWith("[") && trimmed.endsWith("]")
      ? trimmed.slice(1, -1)
      : trimmed;
  if (inner.trim() === "") return [];
  const parts = inner.split(",").map((p) => p.trim());
  const result: (number | null)[] = [];
  for (const p of parts) {
    if (p.toLowerCase() === "null" || p === "") {
      result.push(null);
    } else if (/^-?\d+$/.test(p)) {
      result.push(Number(p));
    } else {
      return null;
    }
  }
  return result;
}

export function parseCharMatrix(raw: string): string[][] | null {
  const trimmed = raw.trim();
  if (!trimmed) return [];
  const rows = trimmed
    .split(/\n|;/)
    .map((r) => r.trim())
    .filter(Boolean);
  if (rows.length === 0) return [];
  const matrix = rows.map((r) =>
    r.includes(",")
      ? r.split(",").map((c) => c.trim().replace(/^['"]|['"]$/g, ""))
      : r.split(/\s+/).length > 1
        ? r.split(/\s+/).map((c) => c.trim())
        : r.split("")
  );
  const cols = matrix[0].length;
  if (cols === 0 || matrix.some((row) => row.length !== cols)) return null;
  return matrix;
}
