"use client";

export type FolderColor =
  | "sand"
  | "violet"
  | "green"
  | "orange"
  | "blue"
  | "teal"
  | "rose"
  | "slate"
  | "olive";

const FOLDER_COLORS: Record<FolderColor, { fill: string; stroke: string }> = {
  sand: { fill: "var(--folder-sand-fill)", stroke: "var(--folder-sand-stroke)" },
  violet: { fill: "var(--folder-violet-fill)", stroke: "var(--folder-violet-stroke)" },
  green: { fill: "var(--folder-green-fill)", stroke: "var(--folder-green-stroke)" },
  orange: { fill: "var(--folder-orange-fill)", stroke: "var(--folder-orange-stroke)" },
  blue: { fill: "var(--folder-blue-fill)", stroke: "var(--folder-blue-stroke)" },
  teal: { fill: "var(--folder-teal-fill)", stroke: "var(--folder-teal-stroke)" },
  rose: { fill: "var(--folder-rose-fill)", stroke: "var(--folder-rose-stroke)" },
  slate: { fill: "var(--folder-slate-fill)", stroke: "var(--folder-slate-stroke)" },
  olive: { fill: "var(--folder-olive-fill)", stroke: "var(--folder-olive-stroke)" },
};

export const FOLDER_ORDER: FolderColor[] = [
  "sand",
  "green",
  "violet",
  "orange",
  "blue",
  "teal",
  "rose",
  "olive",
  "slate",
];

export function FolderIcon({
  color = "sand",
  size = 17,
}: {
  color?: FolderColor;
  size?: number;
}) {
  const palette = FOLDER_COLORS[color];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 18"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M1.5 4.2A1.7 1.7 0 0 1 3.2 2.5h4.1l1.7 2h7.8a1.7 1.7 0 0 1 1.7 1.7v8.1a1.7 1.7 0 0 1-1.7 1.7H3.2a1.7 1.7 0 0 1-1.7-1.7V4.2Z"
        fill={palette.fill}
        stroke={palette.stroke}
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path
        d="M2 7h16"
        stroke={palette.stroke}
        strokeOpacity="0.55"
        strokeWidth="1.1"
      />
    </svg>
  );
}

export function AlgoTraceLogo({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M16 10.6V15.4M8.2 19.4V15.4H23.8V18.6"
        fill="none"
        stroke="var(--ink)"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <rect
        x="9"
        y="2.4"
        width="14"
        height="8.6"
        rx="2.6"
        fill="#fcd4ad"
        stroke="#1d1b18"
        strokeWidth="2"
      />
      <rect
        x="2"
        y="19.4"
        width="12.4"
        height="9"
        rx="2.6"
        fill="#a9c5e8"
        stroke="#1d1b18"
        strokeWidth="2"
      />
      <path
        d="M18 20.4V27.2A5.8 2.2 0 0 0 29.6 27.2V20.4Z"
        fill="#cbbae6"
      />
      <ellipse cx="23.8" cy="20.4" rx="5.8" ry="2.2" fill="#ece4f6" />
      <path
        d="M18 20.4V27.2A5.8 2.2 0 0 0 29.6 27.2V20.4"
        fill="none"
        stroke="#1d1b18"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <ellipse
        cx="23.8"
        cy="20.4"
        rx="5.8"
        ry="2.2"
        fill="none"
        stroke="#1d1b18"
        strokeWidth="2"
      />
    </svg>
  );
}
