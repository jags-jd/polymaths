import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { SettingsSkeleton } from "@/components/loading/PageSkeletons";
import { profileParts } from "@/components/profile/ProfileBody";
import { ProfileLookEditor } from "@/components/settings/ProfileLookEditor";
import { ProfileSettingsForm } from "@/components/settings/ProfileSettingsForm";
import { ShowcaseEditor, type EditorItem } from "@/components/settings/ShowcaseEditor";
import { ProfileThemeStyle } from "@/components/themes/ThemeStyle";
import { getMyProfile, getSessionUser } from "@/lib/auth/session";
import { defaultShowcase } from "@/lib/games/achievements";
import { getCard, getHero, listGames } from "@/lib/games/load";
import { formatChangeDate, nextIgnChangeAt } from "@/lib/profiles/ign-change";
import { getShowcaseRows } from "@/lib/profiles/queries";
import { cardRow, earnedForShowcase, progressBySlug, resolveShowcase, showcaseCards } from "@/lib/profiles/showcase";
import { summarizeGames } from "@/lib/games/my-games";
import { profileGameOrder, profileTotals } from "@/lib/profiles/summary";
import { getPlayerProgressRows } from "@/lib/progress/queries";

export const metadata: Metadata = { title: "Settings · Polymaths", robots: { index: false } };

/**
 * Profile settings — docs/spec.md ("Settings") and
 * docs/decisions/2026-12-03-public-profiles-scope.md. Phase 0.5, step 3:
 * display name, IGN (once per 30 days), bio, and the photo option. Step 4:
 * the showcase (its own panel and save). Step 5: the profile's look (its own
 * panel and save) with a live preview of the profile (#27) and the section
 * order (#31). Jan took out the accent, background and font on 2026-12-08.
 * Always in the profile's default look, whatever preset the player chose.
 */
export default function ProfileSettingsPage() {
  return (
    <>
      <ProfileThemeStyle theme={{ preset: "default" }} />
      <div className="flex-1 bg-(--bg) font-(family-name:--font-body) text-(--text)">
        <Suspense fallback={<SettingsSkeleton />}>
          <Settings />
        </Suspense>
      </div>
    </>
  );
}

async function Settings() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/settings/profile");
  const profile = await getMyProfile();
  if (!profile) redirect("/onboarding");
  // Worked out here, not in the browser, so server and client render the same lock.
  const ignLockedUntil = nextIgnChangeAt(profile.ignChangedAt);

  // The showcase: what the profile shows now, and everything earned to choose from.
  const [rows, showcaseRows] = await Promise.all([getPlayerProgressRows(user.id), getShowcaseRows(user.id)]);
  const games = listGames();
  const progress = progressBySlug(rows);
  // Achievements with a custom card aren't here: they show in the card row by themselves.
  const shown = resolveShowcase(games, progress, showcaseRows, getCard);
  const earned = defaultShowcase(earnedForShowcase(games, progress, getCard), Number.POSITIVE_INFINITY);
  const items: EditorItem[] = earned.map(({ game, achievement }) => ({
    id: achievement.id,
    name: achievement.name,
    tier: achievement.tier,
    gameTitle: game.title,
  }));
  const initialShowcase = {
    featured: shown.filter((s) => s.featured).map((s) => s.achievement.id),
    shelf: shown.filter((s) => !s.featured).map((s) => s.achievement.id),
  };
  const chosen = showcaseRows.length > 0;

  // The live preview: the profile as visitors see it now (saved name, bio and
  // showcase), drawn by the same component as /u/[ign].
  const { started } = summarizeGames(games, rows);
  const startedGames = profileGameOrder(started);
  const previewGames = startedGames.map((g) => g.game);
  const previewCards = showcaseCards(
    [...resolveShowcase(previewGames, progress, showcaseRows, getCard), ...cardRow(previewGames, progress, getCard)],
    { isOwner: false, progressBySlug: new Map() },
    getHero,
    getCard,
  );
  // In parts, so the preview can put the sections in the chosen, unsaved order.
  const preview = profileParts({
    profile: { ign: profile.ign, displayName: profile.displayName, bio: profile.bio, avatarUrl: profile.shownAvatarUrl, createdAt: profile.createdAt },
    totals: profileTotals(started),
    games: startedGames,
    cards: previewCards,
    isOwner: false,
  });

  return (
    <main className="mx-auto flex w-full max-w-[640px] flex-col gap-4 px-4 pt-6 pb-12 sm:gap-5 sm:pt-8">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h1 className="m-0 font-(family-name:--font-display) text-[28px] leading-[1.2] font-bold">Settings</h1>
        <Link href={`/u/${profile.ign}`} className="rounded-sm text-sm font-semibold text-(--accent) underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent)">
          View my profile
        </Link>
      </div>
      <ProfileSettingsForm
        initial={{ displayName: profile.displayName, ign: profile.ign, bio: profile.bio, useInitials: profile.useInitials }}
        // While initials are on no photo is stored, so preview the sign-in one.
        photoUrl={profile.avatarUrl ?? user.providerAvatarUrl}
        ignLockedUntil={ignLockedUntil ? formatChangeDate(ignLockedUntil) : null}
      />
      <ProfileLookEditor initial={{ preset: profile.theme.preset, sectionOrder: profile.theme.sectionOrder }} ign={profile.ign} preview={preview} />
      <ShowcaseEditor
        items={items}
        initial={initialShowcase}
        chosen={chosen}
        version={JSON.stringify([chosen, initialShowcase, items.length])}
        ign={profile.ign}
      />
    </main>
  );
}
