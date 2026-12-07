import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { GameBoxes } from "@/components/profile/GameBoxes";
import { Panel } from "@/components/profile/Panel";
import { ProfileHeader } from "@/components/profile/ProfileHeader";
import { Showcase } from "@/components/profile/Showcase";
import { ProfileThemeStyle, ThemeStyle } from "@/components/themes/ThemeStyle";
import { getSessionUser } from "@/lib/auth/session";
import { listGames } from "@/lib/games/load";
import { summarizeGames } from "@/lib/games/my-games";
import { getProfileByIgn, getShowcaseRows } from "@/lib/profiles/queries";
import { LIGHT_PRESETS } from "@/lib/profiles/theme";
import { progressBySlug, resolveShowcase, showcaseCards } from "@/lib/profiles/showcase";
import { playingSince, profileGameOrder, profileTotals } from "@/lib/profiles/summary";
import { getPlayerProgressRows } from "@/lib/progress/queries";

/**
 * Public profile — docs/spec.md ("Profile") and
 * docs/decisions/2026-12-03-public-profiles-scope.md, built to
 * docs/design/profile.html: header, showcase (step 4,
 * docs/decisions/2026-12-03-profile-achievements.md), games and about, in the
 * player's profile preset (step 5; `lib/profiles/theme.ts`). Social pieces are
 * phase 0.6.
 *
 * Everything depends on the IGN, read at request time, so the page streams
 * behind <Suspense> (Cache Components).
 */

export async function generateMetadata({ params }: PageProps<"/u/[ign]">): Promise<Metadata> {
  const profile = await getProfileByIgn((await params).ign);
  if (!profile) return { title: "Player not found · Polymaths" };
  // Plain title and description for link previews; no generated image (scope decision).
  return {
    title: `${profile.displayName} (@${profile.ign}) · Polymaths`,
    description: `${profile.displayName} on Polymaths`,
  };
}

export default function ProfilePage({ params }: PageProps<"/u/[ign]">) {
  return (
    <>
      {/* The default look while the profile loads (and for unknown IGNs); the player's preset follows. */}
      <ThemeStyle game={{ theme: "default" }} />
      <div className="flex-1 bg-(--bg) bg-(image:--pattern-image) bg-(size:--pattern-size) font-(family-name:--font-body) text-(--text)">
        <Suspense fallback={<div className="min-h-dvh" aria-busy="true" />}>
          <Profile params={params} />
        </Suspense>
      </div>
    </>
  );
}

async function Profile({ params }: Pick<PageProps<"/u/[ign]">, "params">) {
  const profile = await getProfileByIgn((await params).ign);
  if (!profile) notFound();

  const [rows, showcaseRows, viewer] = await Promise.all([getPlayerProgressRows(profile.id), getShowcaseRows(profile.id), getSessionUser()]);
  const { started } = summarizeGames(listGames(), rows);
  const games = profileGameOrder(started);
  const isOwner = viewer?.id === profile.id;

  // Spoilers follow the viewer's progress, never the owner's (scope decision).
  const viewerRows = viewer && !isOwner ? await getPlayerProgressRows(viewer.id) : [];
  const cards = showcaseCards(
    resolveShowcase(
      games.map((g) => g.game),
      progressBySlug(rows),
      showcaseRows,
    ),
    { isOwner, progressBySlug: progressBySlug(viewerRows) },
  );

  return (
    // data-preset / data-tone: the few touches that are more than a token (components' in-data-[…] variants).
    <div data-preset={profile.theme.preset} data-tone={LIGHT_PRESETS.has(profile.theme.preset) ? "light" : "dark"} className="contents">
    <ProfileThemeStyle preset={profile.theme.preset} />
    <main className="mx-auto flex w-full max-w-[1040px] flex-col gap-4 px-4 pt-4 pb-12 text-(length:--body-size) sm:gap-5 sm:pt-5">
      <ProfileHeader profile={profile} totals={profileTotals(started)} isOwner={isOwner} />
      <Panel id="profile-showcase" title="Showcase" count={cards.length > 0 ? `${cards.length} ${cards.length === 1 ? "achievement" : "achievements"}` : undefined}>
        {cards.length > 0 ? (
          <Showcase cards={cards} />
        ) : (
          <p className="m-0 text-(--muted)">
            {isOwner ? "Your best achievements show here as you earn them." : `${profile.displayName} hasn't earned an achievement yet.`}
          </p>
        )}
      </Panel>
      <Panel id="profile-games" title="Games" count={games.length}>
        {games.length > 0 ? (
          <GameBoxes ign={profile.ign} ownerName={profile.displayName} games={games} />
        ) : (
          <p className="m-0 text-(--muted)">{profile.displayName} hasn&apos;t started a game yet.</p>
        )}
      </Panel>
      <Panel id="profile-about" title="About">
        {/* Plain text only (CLAUDE.md principle 6); line breaks kept. */}
        {profile.bio && <p className="m-0 max-w-[64ch] whitespace-pre-line">{profile.bio}</p>}
        <p className={profile.bio ? "mt-3 mb-0 text-sm text-(--muted)" : "m-0 text-sm text-(--muted)"}>{playingSince(profile.createdAt)}</p>
      </Panel>
    </main>
    </div>
  );
}
