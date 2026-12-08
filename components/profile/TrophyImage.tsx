import Image from "next/image";

import { trophySrc } from "@/lib/games/trophies";
import type { AchievementTier } from "@/lib/games/schema";
import { cn } from "@/lib/utils";

/**
 * An achievement tier's trophy (Jan's art, the same in every game; replaces
 * the line badges, Jan 2026-12-08). Decorative: the card around it already
 * says the tier in words. Size it with `className` (e.g. `size-14`); `sizes`
 * is how wide it shows, for next/image.
 */
export function TrophyImage({ tier, className, sizes = "64px" }: { tier: AchievementTier; className?: string; sizes?: string }) {
  return (
    <span aria-hidden="true" className={cn("relative block shrink-0", className)}>
      <Image src={trophySrc(tier)} alt="" fill sizes={sizes} className="object-contain" />
    </span>
  );
}
