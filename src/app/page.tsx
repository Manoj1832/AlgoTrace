"use client";

import dynamic from "next/dynamic";

// Client-only, so the page in the URL and saved state are known on the first render.
const Workspace = dynamic(() => import("@/components/layout/Workspace").then((m) => m.Workspace), { ssr: false });

export default function HomePage() {
  return <Workspace />;
}
