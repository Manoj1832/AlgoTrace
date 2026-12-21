"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

// Keep the SVG at its natural size. Scroll only this diagram, never the workspace.
export function DiagramViewport({
  children,
  focus,
  compact = false,
}: {
  children: ReactNode;
  focus?: string | number;
  compact?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const box = ref.current;
    if (!box) return;
    const reveal = () => {
      if (!box.clientWidth || !box.clientHeight) return;
      const target = box.querySelector("[data-diagram-focus]");
      if (!target) return;
      const outer = box.getBoundingClientRect();
      const rect = target.getBoundingClientRect();
      const x = rect.left - outer.left,
        y = rect.top - outer.top;
      if (x < 0 || x + rect.width > box.clientWidth) box.scrollLeft += x + (rect.width - box.clientWidth) / 2;
      if (y < 0 || y + rect.height > box.clientHeight)
        box.scrollTop += y + (rect.height - box.clientHeight) / 2;
    };
    reveal();
    const observer = new ResizeObserver(reveal);
    observer.observe(box);
    if (box.firstElementChild) observer.observe(box.firstElementChild);
    return () => observer.disconnect();
  }, [focus]);
  return (
    <section ref={ref} className={`w-full min-w-0 overflow-auto ${compact ? "max-h-44" : "max-h-56"}`}>
      {children}
    </section>
  );
}

// Leave normal text untouched. Only constrain long tokens, using the full value as a tooltip.
export function fitText(text: string, size: number, available: number) {
  return text.length * size * 0.62 > available
    ? { textLength: available, lengthAdjust: "spacingAndGlyphs" as const }
    : {};
}
