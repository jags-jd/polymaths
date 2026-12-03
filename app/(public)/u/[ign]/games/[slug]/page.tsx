import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { ChecklistProvider } from "@/components/checklist/ChecklistProvider";
import { ChecklistPage } from "@/components/checklist/layout/ChecklistPage";
import { SaveFile } from "@/components/checklist/skins/smw-save-file/SaveFile";
import { ViewingBar } from "@/components/profile/ViewingBar";
import { ThemeStyle } from "@/components/themes/ThemeStyle";
import { getSessionUser } from "@/lib/auth/session";
import { getGame, hasPage } from "@/lib/games/load";
import { getProfileByIgn } from "@/lib/profiles/queries";
import { getProgressRows } from "@/lib/progress/queries";

/**
 * Another player's checklist, read-only —
 * docs/decisions/2026-12-03-public-profiles-scope.md. The same layouts and
 * skins as /games/[slug], with the owner's ticks and a "Viewing …" bar.
 * Spoilers follow the **viewer's** progress and reveals, never the owner's.
 * Opens for games the player hasn't started too (0%).
 */

type Props = PageProps<"/u/[ign]/games/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { ign, slug } = await params;
  const profile = await getProfileByIgn(ign);
  const game = getGame(slug);
  if (!profile || !game) return { title: "Not found · Polymaths" };
  return {
    title: `${profile.displayName}'s ${game.title} checklist · Polymaths`,
    description: `${profile.displayName}'s progress in ${game.title} on Polymaths`,
  };
}

export default function PlayerGamePage({ params }: Props) {
  return (
    <Suspense fallback={<div className="flex-1" aria-busy="true" />}>
      <PlayerGame params={params} />
    </Suspense>
  );
}

async function PlayerGame({ params }: Pick<Props, "params">) {
  const { ign, slug } = await params;
  const game = getGame(slug);
  if (!game || !hasPage(game)) notFound();
  const profile = await getProfileByIgn(ign);
  if (!profile) notFound();

  const viewer = await getSessionUser();
  // Your own list is the editable one.
  if (viewer?.id === profile.id) redirect(`/games/${game.slug}`);

  const [rows, viewerRows] = await Promise.all([
    getProgressRows(profile.id, game.slug),
    viewer ? getProgressRows(viewer.id, game.slug) : [],
  ]);
  const bar = <ViewingBar profile={profile} started={rows.length > 0} className={game.skin ? "mt-6" : undefined} />;

  return (
    <>
      <ThemeStyle game={game} />
      {/* Read-only: every tick control has aria-pressed, so pointers can't press them (and hover
          doesn't invite it). A keyboard press gets a message from ChecklistProvider. Spoiler reveals,
          search and the page switches stay usable. */}
      <div className="contents [&_button[aria-pressed]]:pointer-events-none">
        <ChecklistProvider game={game} rows={rows} mode="view" viewerRows={viewerRows} ownerName={profile.displayName}>
          {game.skin ? <SaveFile top={bar} /> : <ChecklistPage top={bar} />}
        </ChecklistProvider>
      </div>
    </>
  );
}
