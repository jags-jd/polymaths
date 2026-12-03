import Link from "next/link";

import { ProfileAvatar } from "@/components/profile/ProfileAvatar";
import type { PublicProfile } from "@/lib/profiles/queries";
import { cn } from "@/lib/utils";

/**
 * The bar on top of another player's checklist, /u/[ign]/games/[slug]
 * (docs/design/profile.html, `.viewing`). It takes the game page's tokens.
 */
export function ViewingBar({ profile, started, className }: { profile: PublicProfile; started: boolean; className?: string }) {
  const name = profile.displayName;
  return (
    <div
      role="note"
      className={cn(
        "flex flex-wrap items-center gap-3 rounded-[calc(var(--radius-card)*0.6)] border border-dashed border-(--accent) bg-(--surface-2) px-3.5 py-2.5 text-sm text-(--text)",
        className,
      )}
    >
      <ProfileAvatar name={name} url={profile.avatarUrl} className="size-7" textClassName="text-xs" />
      <p className="m-0 flex-[1_1_200px]">
        <strong>Viewing {name}&apos;s progress</strong> · read-only.{" "}
        {started ? null : <>{name} hasn&apos;t started this game yet. </>}
        Spoilers stay hidden until <em>you</em> reveal or finish them.
      </p>
      <Link href={`/u/${profile.ign}`} className="font-semibold text-(--accent) underline underline-offset-2">
        ← Back to {name}&apos;s profile
      </Link>
    </div>
  );
}
