import Link from "next/link";
import { Suspense } from "react";

import { HEADER_FOCUS } from "@/components/layout/header-styles";
import { HeaderNav } from "@/components/layout/HeaderNav";
import { HeaderSearch } from "@/components/layout/HeaderSearch";
import { Logo } from "@/components/layout/Logo";
import { UserMenu } from "@/components/layout/UserMenu";
import { getMyProfile, getSessionUser } from "@/lib/auth/session";
import { hasPage, listGames } from "@/lib/games/load";

/**
 * The site bar (docs/themes.md, "Site header"; nav bar chosen by Jan
 * 2026-12-07, docs/design/home-options.html "A"): logo, Games / Profile,
 * game search, account. The same white bar with Jan's logo on every page
 * (2026-12-07): `.site-header` in app/globals.css pins its colours and font.
 */

export function SiteHeader() {
  return (
    <header className="site-header relative">
      {/* Same width as a game page's content, so the logo lines up with the cards. */}
      <div className="mx-auto flex h-14 w-full max-w-[1040px] items-center gap-3 px-4 sm:gap-6">
        <Link href="/" className={`${HEADER_FOCUS} flex shrink-0 items-center rounded-md`}>
          <Logo priority />
        </Link>
        {/* The session is read at request time, so it streams in (Cache Components). */}
        <Suspense fallback={<div className="ml-auto size-8 rounded-full bg-current/10 motion-safe:animate-pulse" aria-hidden="true" />}>
          <HeaderRest />
        </Suspense>
      </div>
    </header>
  );
}

/** Nav, search and account: the nav needs your IGN, so all three stream in together. */
async function HeaderRest() {
  const user = await getSessionUser();
  const profile = user ? await getMyProfile() : null;
  const games = listGames()
    .filter(hasPage)
    .map((g) => ({ slug: g.slug, title: g.title }));
  return (
    <>
      <HeaderNav ign={profile?.ign ?? null} />
      <div className="ml-auto flex items-center gap-2 sm:gap-4">
        <HeaderSearch games={games} />
        <HeaderAccount />
      </div>
    </>
  );
}

async function HeaderAccount() {
  const user = await getSessionUser();
  if (!user) {
    return (
      <Link
        href="/login"
        className={`${HEADER_FOCUS} inline-flex h-8 items-center rounded-full border-2 border-current px-3.5 text-sm font-bold hover:bg-white/10`}
      >
        Sign in
      </Link>
    );
  }

  // Signed in but not onboarded yet: the proxy keeps them on /onboarding.
  const profile = await getMyProfile();
  return (
    <UserMenu
      ign={profile?.ign ?? null}
      displayName={profile?.displayName ?? user.providerName ?? "Player"}
      avatarUrl={profile ? profile.shownAvatarUrl : user.providerAvatarUrl}
    />
  );
}
