export type Route = { section: "dsa" | "cs" | "design"; problem?: number; subject?: string; question?: number; topic?: string };

/** `#dsa/167`, `#cs/OOPS/2`, `#design`. Anything else returns null. */
export function parseRoute(hash: string): Route | null {
  const [section, a, b] = hash.replace(/^#/, "").split("/");
  const positive = (v?: string) => (v && /^[1-9]\d*$/.test(v) ? Number(v) : undefined);
  if (section === "dsa") return { section, problem: positive(a) };
  if (section === "design") return { section, topic: a };
  if (section === "cs" && ["OOPS", "OS", "CN", "DBMS"].includes(a)) return { section, subject: a, question: positive(b) };
  return null;
}

export const readRoute = () => (typeof window === "undefined" ? null : parseRoute(window.location.hash));

/** replaceState keeps Back working as before and does not fire hashchange. */
export function writeRoute(path: string) {
  if (typeof window !== "undefined") window.history.replaceState(window.history.state, "", `#${path}`);
}
