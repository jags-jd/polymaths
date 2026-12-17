import Link from "next/link";
import { Suspense } from "react";

import { ShelfGrid, ShelfTile } from "@/components/home/Shelf";
import { Spotlight } from "@/components/home/Spotlight";
import { HomeSkeleton } from "@/components/loading/PageSkeletons";
import { buttonVariants } from "@/components/ui/button";
import { getMyProfile, getSessionUser } from "@/lib/auth/session";
import { getCover, hasPage, listGames } from "@/lib/games/load";
import { lastTickedSection, summarizeGames } from "@/lib/games/my-games";
import { getPlayerProgressRows } from "@/lib/progress/queries";

/**
 * Home — docs/spec.md ("Home"); design chosen by Jan 2026-12-07
 * (docs/design/home-options.html: Spotlight with the box-art shelf below).
 * Visitors get the pitch and every game on the shelf. Players get their most
 * recently played game in the Spotlight, then the shelf: started games first
 * (most recently played first), then the rest. Game search lives in the site
 * header. Friends' activity arrives in 0.6.
 */
export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-[1040px] flex-1 flex-col gap-10 px-4 py-10 sm:py-12">
      {/* Who's viewing is read at request time, so it streams in (Cache Components). */}
      <Suspense fallback={<HomeSkeleton />}>
        <HomeForViewer />
      </Suspense>
    </main>
  );
}

async function HomeForViewer() {
  const user = await getSessionUser();
  const [profile, rows] = await Promise.all([
    getMyProfile(),
    user ? getPlayerProgressRows(user.id) : [],
  ]);

  if (!user || !profile) {
    return (
      <>
        <div className="flex flex-col items-start gap-3">
          <h1 className="font-heading text-4xl font-bold tracking-tight">Polymaths</h1>
          <p className="text-muted-foreground">Tick off everything there is to do in your favourite games.</p>
          <Link href="/login" className={buttonVariants({ size: "lg", className: "mt-3 h-11 px-5 text-base" })}>
            Sign in to start tracking
          </Link>
        </div>
        <ShelfSection>
          {listGames()
            .filter(hasPage)
            .map((game, i) => (
              <ShelfTile key={game.slug} game={game} cover={getCover(game)} priority={i < 5} />
            ))}
        </ShelfSection>
      </>
    );
  }

  const { started, others } = summarizeGames(listGames(), rows);
  const [latest, ...rest] = started;

  return (
    <>
      <h1 className="sr-only">Polymaths</h1>
      {latest ? (
        <Spotlight game={latest.game} cover={getCover(latest.game)} progress={latest.progress} lastSection={lastTickedSection(latest.game, rows)} />
      ) : (
        <p className="text-muted-foreground">Nothing ticked yet, {profile.displayName}. Pick a game below to start.</p>
      )}
      <ShelfSection>
        {rest.map((s) => (
          <ShelfTile key={s.game.slug} game={s.game} cover={getCover(s.game)} progress={s.progress} />
        ))}
        {others.map((game) => (
          <ShelfTile key={game.slug} game={game} cover={getCover(game)} />
        ))}
      </ShelfSection>
    </>
  );
}

function ShelfSection({ children }: { children: React.ReactNode }) {
  return (
    <section aria-labelledby="games" className="flex flex-col gap-4">
      <h2 id="games" className="font-heading text-xl font-bold tracking-tight">
        Games
      </h2>
      <ShelfGrid>{children}</ShelfGrid>
    </section>
  );
}
