import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { HeroCropper, type HeroToolGame } from "@/components/dev/HeroCropper";
import { registry } from "@/data/games/registry";
import { coverDetailsOf } from "@/lib/games/cover-image";
import { getHero, hasPage, listGames } from "@/lib/games/load";
import { showcaseCards } from "@/lib/profiles/showcase";

export const metadata: Metadata = { title: "Hero tool · Polymaths", robots: { index: false } };

/**
 * The hero tool (Jan, 2026-12-08): add or replace each game's platinum hero
 * image (with where it came from) and frame it for the profile showcase's
 * featured card ("Poster"), then save the image, its art.ts entry and its line
 * in data/heroes.json. Only platinum achievements show it. Development only:
 * under `pnpm build` / production this page is a 404. See docs/themes.md, "Showcase".
 */
export default function HeroToolPage() {
  if (process.env.NODE_ENV !== "development") notFound();

  const games: HeroToolGame[] = listGames()
    .filter(hasPage)
    .flatMap((game) => {
      const achievement = game.achievements?.find((a) => a.tier === "platinum");
      if (!achievement) return [];
      const [card] = showcaseCards([{ game, achievement, featured: true }], { isOwner: true, progressBySlug: new Map() });
      return [
        {
          slug: game.slug,
          title: game.title,
          hero: getHero(game),
          details: coverDetailsOf(registry.find((e) => e.game.slug === game.slug)?.art.hero),
          card: { ...card!, hero: null },
        },
      ];
    });

  return (
    <main className="mx-auto flex w-full max-w-[1140px] flex-1 flex-col gap-6 px-4 py-10">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-3xl font-bold tracking-tight">Hero tool</h1>
        <p className="text-muted-foreground">
          Add or replace each game&apos;s platinum hero image, the picture behind a featured platinum achievement on a profile. Save writes the image, the game&apos;s <code className="text-sm">art.ts</code> and <code className="text-sm">data/heroes.json</code>; commit them like any other change. Only works under <code className="text-sm">pnpm dev</code>.
        </p>
      </div>
      <HeroCropper games={games} />
    </main>
  );
}
