import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { GameImporter } from "@/components/dev/GameImporter";

export const metadata: Metadata = { title: "Game import · Polymaths", robots: { index: false } };

/**
 * The game import tool (Jan, 2026-12-07): drop a game JSON in the format of
 * docs/game-import-format.md (and its cover image), check it, and write the
 * game's files into the repo. Development only: under `pnpm build` /
 * production this page is a 404.
 */
export default function GameImportPage() {
  if (process.env.NODE_ENV !== "development") notFound();

  return (
    <main className="mx-auto flex w-full max-w-[880px] flex-1 flex-col gap-6 px-4 py-10">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-3xl font-bold tracking-tight">Add a game</h1>
        <p className="text-muted-foreground">
          Drop a game&apos;s JSON (format: <code className="text-sm">docs/game-import-format.md</code>) and, if you have it, its cover image. Nothing is written until you press Create. Only works under <code className="text-sm">pnpm dev</code>.
        </p>
      </div>
      <GameImporter />
    </main>
  );
}
