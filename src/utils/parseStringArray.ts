// Keep repeated entries, commas, empty strings and whitespace exactly as supplied.
export function parseStringArray(raw: string): string[] | null {
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) && value.every((item) => typeof item === "string") ? value : null;
  } catch {
    return null;
  }
}
