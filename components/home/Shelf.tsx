import Link from "next/link";

import { CoverArt } from "@/components/games/CoverArt";
import type { Cover } from "@/lib/games/load";
import type { Progress } from "@/lib/games/progress";
import type { Game } from "@/lib/games/schema";
import { profileBox } from "@/lib/themes/tokens";

type TileGame = Pick<Game, "slug" | "title" | "theme" | "accent" | "skin">;

/**
 * The home page's box-art shelf (docs/design/home-options.html, "Box-art
 * shelf", chosen by Jan 2026-12-07): a game's cover, its % and a progress line
 * along the cover's bottom edge, then its title and "X of Y done" (or "Not
 * started"). The line is the game's own colour (`profileBox`). The cover is
 * passed in (`getCover`), so the crop tool can render the very same tile.
 */
export function ShelfTile({ game, cover, progress, priority = false }: { game: TileGame; cover: Cover | null; progress?: Progress; priority?: boolean }) {
  const started = progress !== undefined;
  const color = profileBox(game).fill;

  return (
    <Link prefetch={true} href={`/games/${game.slug}`} className="group flex flex-col gap-2.5 rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-offset-4">
      <CoverArt
        game={game}
        cover={cover}
        sizes="(min-width: 1040px) 190px, (min-width: 640px) 30vw, 45vw"
        priority={priority}
        className="rounded-xl shadow-[0_10px_24px_-10px_rgb(0_0_0/.45)] transition-[translate,box-shadow] duration-200 group-hover:-translate-y-1 group-hover:shadow-[0_18px_30px_-12px_rgb(0_0_0/.5)] motion-reduce:transition-none motion-reduce:group-hover:translate-y-0"
      >
        {started && (
          <>
            <span className="absolute top-2 right-2 rounded-full bg-black/75 px-2 py-0.5 text-xs font-extrabold text-white tabular-nums">
              {progress.percent}%
            </span>
            <div
              role="progressbar"
              aria-label={`${game.title} progress`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress.percent}
              className="absolute inset-x-0 bottom-0 h-1.5 bg-black/50"
            >
              <div className="h-full" style={{ width: `${progress.percent}%`, background: color }} />
            </div>
          </>
        )}
      </CoverArt>
      <div className="flex flex-col gap-0.5">
        <span className="text-sm leading-snug font-bold">{game.title}</span>
        <span className="text-[13px] text-muted-foreground tabular-nums">
          {started ? `${progress.done} of ${progress.total} done` : "Not started"}
        </span>
      </div>
    </Link>
  );
}

/** Two columns on phones, three from `sm`, five from `lg` (the tiles are ~190px wide in a 1040px page). */
export function ShelfGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-5">{children}</div>;
}
