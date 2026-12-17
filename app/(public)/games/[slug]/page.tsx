import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ChecklistProvider } from "@/components/checklist/ChecklistProvider";
import { ChecklistPage } from "@/components/checklist/layout/ChecklistPage";
import { SaveFile } from "@/components/checklist/skins/smw-save-file/SaveFile";
import { ChecklistSkeleton, GameSkeleton } from "@/components/loading/PageSkeletons";
import { ThemeStyle } from "@/components/themes/ThemeStyle";
import { getSessionUser } from "@/lib/auth/session";
import { getGame, hasPage, listGames } from "@/lib/games/load";
import type { Game } from "@/lib/games/schema";
import { getProgressRows } from "@/lib/progress/queries";

/**
 * Game checklist — docs/spec.md ("Game checklist"). Public: visitors see the
 * list with nothing ticked and are asked to sign in when they tap.
 *
 * Every supported game is prerendered (generateStaticParams); the player's
 * progress streams in behind <Suspense> (Cache Components).
 */

export function generateStaticParams() {
  return listGames().map((game) => ({ slug: game.slug }));
}

export async function generateMetadata({ params }: PageProps<"/games/[slug]">): Promise<Metadata> {
  const game = getGame((await params).slug);
  return game ? { title: `${game.title} checklist · Polymaths` } : {};
}

export default function GamePage({ params }: PageProps<"/games/[slug]">) {
  return (
    <Suspense fallback={<ChecklistSkeleton />}>
      <GameForSlug params={params} />
    </Suspense>
  );
}

// Per-link prefetch resolves the slug and public checklist. Only the inner
// boundary needs a live session, so progress never enters the shared preview.
async function GameForSlug({ params }: Pick<PageProps<"/games/[slug]">, "params">) {
  const game = getGame((await params).slug);
  // `dynamicParams` isn't available with Cache Components, so unknown slugs
  // are rejected here.
  if (!game || !hasPage(game)) notFound();

  return (
    <>
      <ThemeStyle game={game} />
      <Suspense fallback={<GameSkeleton game={game} />}>
        <PlayerChecklist game={game} />
      </Suspense>
    </>
  );
}

async function PlayerChecklist({ game }: { game: Game }) {
  const user = await getSessionUser();
  const rows = user ? await getProgressRows(user.id, game.slug) : [];
  return (
    <ChecklistProvider game={game} rows={rows} mode={user ? "edit" : "sign-in"}>
      {game.skin ? <SaveFile /> : <ChecklistPage />}
    </ChecklistProvider>
  );
}
