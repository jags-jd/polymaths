import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ProfileSkeleton } from "@/components/loading/PageSkeletons";
import { ProfileBody } from "@/components/profile/ProfileBody";
import { ProfileThemeStyle, ThemeStyle } from "@/components/themes/ThemeStyle";
import { getSessionUser } from "@/lib/auth/session";
import { getCard, getHero, listGames } from "@/lib/games/load";
import { summarizeGames } from "@/lib/games/my-games";
import { getProfileByIgn, getShowcaseRows } from "@/lib/profiles/queries";
import { LIGHT_PRESETS } from "@/lib/profiles/theme";
import { cardRow, progressBySlug, resolveShowcase, showcaseCards } from "@/lib/profiles/showcase";
import { profileGameOrder, profileTotals } from "@/lib/profiles/summary";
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
      <div className="flex-1 overflow-x-clip bg-(--bg) bg-(image:--pattern-image) bg-(size:--pattern-size) bg-(position:--pattern-position) font-(family-name:--font-body) text-(--text)">
        <Suspense fallback={<ProfileSkeleton />}>
          <Profile params={params} />
        </Suspense>
      </div>
    </>
  );
}

async function Profile({ params }: Pick<PageProps<"/u/[ign]">, "params">) {
  const { ign } = await params;
  const [profile, viewer] = await Promise.all([getProfileByIgn(ign), getSessionUser()]);
  if (!profile) notFound();

  const isOwner = viewer?.id === profile.id;
  const [rows, showcaseRows, viewerRows] = await Promise.all([
    getPlayerProgressRows(profile.id),
    getShowcaseRows(profile.id),
    // Only another signed-in player needs a separate spoiler check.
    viewer && !isOwner ? getPlayerProgressRows(viewer.id) : [],
  ]);
  const { started } = summarizeGames(listGames(), rows);
  const games = profileGameOrder(started);
  const ownerGames = games.map((g) => g.game);
  const ownerProgress = progressBySlug(rows);
  // The showcase (up to 12), then the card row (every earned achievement with a custom card).
  const cards = showcaseCards(
    [...resolveShowcase(ownerGames, ownerProgress, showcaseRows, getCard), ...cardRow(ownerGames, ownerProgress, getCard)],
    { isOwner, progressBySlug: progressBySlug(viewerRows) },
    getHero,
    getCard,
  );

  return (
    // data-preset / data-tone: the few touches that are more than a token (components' in-data-[…] variants).
    <div data-preset={profile.theme.preset} data-tone={LIGHT_PRESETS.has(profile.theme.preset) ? "light" : "dark"} className="contents">
    <ProfileThemeStyle theme={profile.theme} />
    <main className="mx-auto flex w-full max-w-[1040px] flex-col gap-4 px-4 pt-4 pb-12 text-(length:--body-size) sm:gap-5 sm:pt-5">
      <ProfileBody profile={profile} totals={profileTotals(started)} games={games} cards={cards} isOwner={isOwner} order={profile.theme.sectionOrder} />
    </main>
    </div>
  );
}
