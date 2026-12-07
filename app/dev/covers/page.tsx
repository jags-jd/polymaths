import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CoverCropper, type CropperGame } from "@/components/dev/CoverCropper";
import { getCover, hasPage, listGames } from "@/lib/games/load";

export const metadata: Metadata = { title: "Cover crop tool · Polymaths", robots: { index: false } };

/**
 * The cover crop tool (Jan, 2026-12-07): frame each game's box art for the
 * home page's shelf and Spotlight, then save it to `data/games/<slug>/cover.json`.
 * Development only: under `pnpm build` / production this page is a 404.
 * See docs/themes.md, "Cover art".
 */
export default function CoverCropPage() {
  if (process.env.NODE_ENV !== "development") notFound();

  const games: CropperGame[] = listGames()
    .filter(hasPage)
    .map((g) => ({
      game: { slug: g.slug, title: g.title, platforms: g.platforms, theme: g.theme, accent: g.accent, skin: g.skin },
      cover: getCover(g),
    }));

  return (
    <main className="mx-auto flex w-full max-w-[1040px] flex-1 flex-col gap-6 px-4 py-10">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-3xl font-bold tracking-tight">Cover crop tool</h1>
        <p className="text-muted-foreground">
          Frame each game&apos;s box art for the home page. Save writes the game&apos;s <code className="text-sm">cover.json</code>; commit it like any other change. Only works under <code className="text-sm">pnpm dev</code>.
        </p>
      </div>
      <CoverCropper games={games} />
    </main>
  );
}
