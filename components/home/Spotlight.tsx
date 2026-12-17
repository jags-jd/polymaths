import Image from "next/image";
import Link from "next/link";

import { CoverArt } from "@/components/games/CoverArt";
import type { Cover } from "@/lib/games/load";
import type { LastSection } from "@/lib/games/my-games";
import type { Progress } from "@/lib/games/progress";
import type { Game } from "@/lib/games/schema";
import { profileBox } from "@/lib/themes/tokens";

type SpotlightGame = Pick<Game, "slug" | "title" | "platforms" | "theme" | "accent" | "skin">;

/**
 * The home page's Spotlight (docs/design/home-options.html, "Spotlight", chosen
 * by Jan 2026-12-07): the game you ticked something in most recently, big,
 * over a blurred copy of its cover. Its ring shows the game's %, then "X of Y
 * done" and how far along the section you last ticked in is.
 *
 * Text sits on a near-black base plus a dark scrim, never on the bare art,
 * so it reads whatever the cover's colours. The cover is passed in
 * (`getCover`), so the crop tool can render the very same Spotlight.
 */
export function Spotlight({
  game,
  cover,
  progress,
  lastSection,
}: {
  game: SpotlightGame;
  cover: Cover | null;
  progress: Progress;
  lastSection: LastSection | null;
}) {
  const color = profileBox(game).fill;

  return (
    <Link
      prefetch={true} href={`/games/${game.slug}`}
      className="group relative isolate grid items-center gap-6 overflow-hidden rounded-3xl bg-neutral-950 p-5 text-white outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-offset-4 sm:grid-cols-[200px_1fr] sm:gap-8 sm:p-8"
    >
      {cover && (
        <Image src={cover.src} alt="" fill sizes="1040px" aria-hidden="true" className="-z-20 scale-110 object-cover blur-2xl brightness-50 saturate-150" />
      )}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-black/30 to-black/60" />

      <CoverArt game={game} cover={cover} sizes="200px" priority className="w-28 rounded-2xl shadow-[0_24px_40px_-14px_rgb(0_0_0/.7)] sm:w-[200px]" />

      <div className="flex flex-col items-start gap-1">
        <h2 className="font-heading text-3xl leading-tight font-black tracking-tight text-balance sm:text-4xl">{game.title}</h2>
        <p className="text-sm text-neutral-200">{game.platforms.join(" · ")}</p>

        <div className="mt-5 flex items-center gap-5">
          <Ring percent={progress.percent} color={color} />
          <p className="flex flex-col gap-0.5 text-sm leading-relaxed text-neutral-100">
            <span className="text-base font-bold text-white tabular-nums">
              {progress.done} of {progress.total} done
            </span>
            {lastSection && (
              <span className="tabular-nums">
                {lastSection.title}: {lastSection.progress.percent}% done
              </span>
            )}
          </p>
        </div>

        <span className="mt-5 inline-flex h-10 items-center rounded-full bg-white px-5 text-sm font-extrabold text-neutral-950 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none">
          Continue →
        </span>
      </div>
    </Link>
  );
}

/** The game's % in a ring of its own colour. */
function Ring({ percent, color }: { percent: number; color: string }) {
  const r = 36;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid size-[84px] shrink-0 place-items-center">
      <svg viewBox="0 0 84 84" className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx="42" cy="42" r={r} fill="rgb(0 0 0 / .45)" stroke="rgb(255 255 255 / .2)" strokeWidth="8" />
        <circle cx="42" cy="42" r={r} fill="none" stroke={color} strokeWidth="8" strokeLinecap={percent > 0 ? "round" : "butt"} strokeDasharray={`${(c * percent) / 100} ${c}`} />
      </svg>
      <span className="relative text-lg font-black tabular-nums">{percent}%</span>
    </div>
  );
}
