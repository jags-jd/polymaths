import Image from "next/image";

import { COVER_ASPECT, coverImageStyle, type CoverCrop } from "@/lib/games/cover";
import type { Cover } from "@/lib/games/load";
import type { Game } from "@/lib/games/schema";
import { initials } from "@/lib/profiles/initials";
import { gameTokens } from "@/lib/themes/tokens";
import { cn } from "@/lib/utils";

/**
 * A game's box art in a 3:4 frame, cropped as its `cover.json` says
 * (lib/games/cover.ts). With `fit: "contain"` the whole cover shows over a
 * blurred, darkened copy of itself. No cover → the themed placeholder
 * (initials + "Image", CLAUDE.md "Art policy") in the game's header colours.
 *
 * Decorative by default (the tile's link already names the game). Hook-free,
 * so the dev crop tool renders the very same frame.
 */
export function CoverArt({
  game,
  cover,
  crop = cover?.crop,
  sizes,
  priority = false,
  className,
  style,
  children,
}: {
  game: Pick<Game, "title" | "theme" | "accent" | "skin">;
  cover: Cover | null;
  /** Overrides the saved crop (the crop tool's live preview). */
  crop?: CoverCrop;
  /** next/image `sizes`: how wide the frame is on screen. */
  sizes: string;
  priority?: boolean;
  className?: string;
  /** Extra frame styles (the profile boxes clip a copy to show progress). */
  style?: React.CSSProperties;
  /** Overlays (a % badge, a progress line), drawn above the art. */
  children?: React.ReactNode;
}) {
  const frame = cn("relative isolate overflow-hidden bg-neutral-900", className);

  if (!cover || !crop) {
    const t = gameTokens(game);
    return (
      <div className={frame} style={{ aspectRatio: COVER_ASPECT, background: t["header-bg"], color: t["header-text"], ...style }}>
        <div aria-hidden="true" className="flex h-full flex-col items-center justify-center gap-1 font-extrabold">
          <span className="text-3xl tracking-tight">{initials(game.title)}</span>
          <span className="text-xs font-semibold opacity-80">Image</span>
        </div>
        {children}
      </div>
    );
  }

  return (
    <div className={frame} style={{ aspectRatio: COVER_ASPECT, ...style }}>
      {crop.fit === "contain" && (
        // The same image, blurred, fills what the whole cover leaves empty.
        <Image
          src={cover.src}
          alt=""
          fill
          sizes={sizes}
          aria-hidden="true"
          className="-z-10 scale-125 object-cover blur-xl brightness-[.6] saturate-[1.2]"
        />
      )}
      <Image src={cover.src} alt="" fill sizes={sizes} priority={priority} style={coverImageStyle(crop)} />
      {children}
    </div>
  );
}
