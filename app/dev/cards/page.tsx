import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CardTool, type CardToolGame } from "@/components/dev/CardTool";
import { DevToolHeader } from "@/components/dev/DevToolHeader";
import { registry } from "@/data/games/registry";
import { canHaveCard, cardArtKey } from "@/lib/games/cards";
import { coverDetailsOf } from "@/lib/games/cover-image";
import { getCard, hasPage, listGames } from "@/lib/games/load";

export const metadata: Metadata = { title: "Card tool · Polymaths", robots: { index: false } };

/**
 * The card tool (Jan, 2026-12-14): add, replace or remove a custom card for a
 * gold achievement. On a profile, every earned achievement with a card shows
 * in the card row between the featured hero and the shelf (lib/games/cards.ts).
 * Save writes the image and its art.ts entry. Development only: under
 * `pnpm build` / production this page is a 404. See docs/themes.md, "Showcase".
 */
export default function CardToolPage() {
  if (process.env.NODE_ENV !== "development") notFound();

  const games: CardToolGame[] = listGames()
    .filter(hasPage)
    .flatMap((game) => {
      const art = registry.find((e) => e.game.slug === game.slug)?.art ?? {};
      const achievements = (game.achievements ?? []).filter(canHaveCard).map((a) => ({
        id: a.id,
        name: a.name,
        tier: a.tier,
        why: a.why ?? null,
        card: getCard(game, a.id),
        details: coverDetailsOf(art[cardArtKey(a.id)]),
      }));
      return achievements.length > 0 ? [{ slug: game.slug, title: game.title, achievements }] : [];
    });

  return (
    <main className="mx-auto flex w-full max-w-[1140px] flex-1 flex-col gap-6 px-4 py-10">
      <DevToolHeader title="Card tool">
        Give a gold achievement its own card. On a profile, every earned achievement with a card shows as the whole card, in a row between the featured hero and the shelf (4 across, up to 16). Save writes the image and the game&apos;s <code className="text-sm">art.ts</code>; commit them like any other change. Only works under <code className="text-sm">pnpm dev</code>.
      </DevToolHeader>
      <CardTool games={games} />
    </main>
  );
}
