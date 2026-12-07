import Link from "next/link";

import { isComplete } from "@/lib/games/progress";
import type { GameSummary } from "@/lib/games/my-games";
import { PROFILE_CROWN, profileBox } from "@/lib/themes/tokens";

/**
 * "Games" on a profile (docs/design/profile.html, `.boxes`; Jan chose the
 * fill-up boxes on 2026-12-03): one box per started game in its own colours,
 * filling from the bottom with progress, a crown at 100%. Each opens the
 * player's read-only checklist.
 */
export function GameBoxes({ ign, ownerName, games }: { ign: string; ownerName: string; games: readonly GameSummary[] }) {
  return (
    <ul className="m-0 grid list-none grid-cols-2 gap-2.5 p-0 sm:grid-cols-4 sm:gap-3.5">
      {games.map(({ game, progress }) => {
        const box = profileBox(game);
        const complete = isComplete(progress);
        return (
          <li key={game.slug}>
            <Link
              href={`/u/${ign}/games/${game.slug}`}
              aria-label={`${game.title}, ${progress.percent}%${complete ? ", complete" : ""}. View ${ownerName}'s checklist`}
              className="relative isolate flex aspect-3/4 flex-col justify-between overflow-hidden rounded-[calc(var(--radius-card)*0.75)] border border-(--border) p-3.5 in-data-[preset=smw]:border-3 text-white no-underline outline-offset-2 hover:outline-3 hover:outline-(--accent) focus-visible:outline-3 focus-visible:outline-(--accent)"
              style={{ background: box.empty }}
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 -z-10 before:absolute before:inset-x-0 before:-top-px before:h-0.5 before:bg-white/65"
                style={{
                  height: `${progress.percent}%`,
                  background: `linear-gradient(180deg, ${box.fill}, color-mix(in srgb, ${box.fill} 60%, #000))`,
                }}
              />
              {complete && (
                <svg aria-hidden="true" viewBox="0 0 24 24" className="absolute top-3 right-3 size-6 drop-shadow-[0_1px_2px_#000a]" fill={PROFILE_CROWN}>
                  <path d="M3 7l4.5 4L12 4l4.5 7L21 7l-2 11H5L3 7zm2 13h14v2H5z" />
                </svg>
              )}
              <span
                className="pr-7 text-[17px] leading-[1.2] font-extrabold [text-shadow:0_1px_2px_#0009]"
                style={{ fontFamily: box.font, textTransform: box.uppercase ? "uppercase" : undefined }}
              >
                {game.title}
              </span>
              <span>
                <span className="block font-(family-name:--font-number) text-[34px] leading-none font-bold tabular-nums [text-shadow:0_2px_6px_#0008] sm:text-[44px] in-data-[preset=smw]:text-lg in-data-[preset=smw]:leading-[1.2] in-data-[preset=smw]:font-normal sm:in-data-[preset=smw]:text-[22px]">
                  {progress.percent}%
                </span>
                <span className="mt-1.5 block text-[13px] tabular-nums [text-shadow:0_1px_2px_#0009]">
                  {progress.done.toLocaleString("en-US")} of {progress.total.toLocaleString("en-US")}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
