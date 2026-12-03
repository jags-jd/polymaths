import Link from "next/link";

import { PANEL } from "@/components/profile/Panel";
import { ProfileAvatar } from "@/components/profile/ProfileAvatar";
import type { PublicProfile } from "@/lib/profiles/queries";
import type { ProfileTotals } from "@/lib/profiles/summary";
import { PROFILE_BAND } from "@/lib/themes/tokens";

/**
 * The profile's hero (docs/design/profile.html, `.hero`): a band, the avatar
 * overlapping it, display name and IGN, and three totals. No follower counts
 * or Follow button until phase 0.6. The owner gets "Edit profile".
 */
export function ProfileHeader({ profile, totals, isOwner = false }: { profile: PublicProfile; totals: ProfileTotals; isOwner?: boolean }) {
  const items = [
    { n: totals.gamesStarted, label: totals.gamesStarted === 1 ? "game started" : "games started" },
    { n: totals.gamesComplete, label: "at 100%" },
    { n: totals.thingsDone, label: totals.thingsDone === 1 ? "thing done" : "things done" },
  ];
  return (
    <section aria-labelledby="profile-name" className={PANEL}>
      <div className="h-21 border-b border-(--border) sm:h-28" style={{ background: PROFILE_BAND }} />
      <div className="px-4 pb-4 sm:grid sm:grid-cols-[auto_1fr_auto] sm:items-end sm:gap-x-5 sm:px-5 sm:pb-5">
        <ProfileAvatar
          name={profile.displayName}
          url={profile.avatarUrl}
          className="-mt-10.5 size-21 border-4 border-(--surface) shadow-[0_0_0_1px_var(--border)] sm:-mt-13 sm:size-26"
          textClassName="text-[32px] sm:text-[40px]"
        />
        <div className="min-w-0 pt-1 sm:pt-3">
          <h1 id="profile-name" className="m-0 font-(family-name:--font-display) text-[26px] leading-[1.2] font-bold tracking-[0.01em] wrap-anywhere sm:text-[32px]">
            {profile.displayName}
          </h1>
          <p className="mt-0.5 text-[15px] text-(--muted)">@{profile.ign}</p>
        </div>
        {isOwner && (
          <div className="mt-3 flex items-center gap-2 sm:mt-0">
            <Link
              href="/settings/profile"
              className="inline-flex h-9 items-center rounded-(--radius-control) border border-(--accent) bg-(--accent) px-4 text-sm font-semibold text-(--on-accent) no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent)"
            >
              Edit profile
            </Link>
          </div>
        )}
        <dl className="col-span-full mt-3 flex flex-wrap gap-2 sm:mt-4">
          {items.map((item) => (
            <div key={item.label} className="flex flex-[1_1_30%] flex-col-reverse rounded-[calc(var(--radius-card)*0.6)] bg-(--surface-2) px-2.5 py-2 sm:flex-[1_1_140px] sm:px-3.5 sm:py-2.5">
              <dt className="text-[13px] text-(--muted)">{item.label}</dt>
              <dd className="m-0 font-(family-name:--font-display) text-lg leading-[1.2] font-bold tabular-nums sm:text-[22px]">
                {item.n.toLocaleString("en-US")}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
