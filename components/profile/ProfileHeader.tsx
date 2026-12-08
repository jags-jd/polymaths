import Link from "next/link";

import { DISPLAY, PANEL } from "@/components/profile/Panel";
import { ProfileAvatar } from "@/components/profile/ProfileAvatar";
import type { PublicProfile } from "@/lib/profiles/queries";
import type { ProfileTotals } from "@/lib/profiles/summary";
import { cn } from "@/lib/utils";

/**
 * The profile's hero (docs/design/profile.html, `.hero`): a band, the avatar
 * overlapping it, display name and IGN, and three totals. No follower counts
 * or Follow button until phase 0.6. The owner gets "Edit profile".
 * Styled by the profile preset's tokens; Super Mario World adds chunky brown
 * frames (`[data-preset="smw"]`), Elden Ring an ornament under the name,
 * Yoshi a cut-paper hillside in the band and stitched felt (`BAND_SCENE` and
 * `data-pf`, styled in app/globals.css).
 */
/** The Yoshi band's cut-paper pieces, back to front (app/globals.css, `[data-pf-scene]`). */
const BAND_SCENE = ["sun", "cloud-1", "cloud-2", "hill-1", "hill-2", "hill-3", "flower-1", "flower-2", "flower-3", "flower-4", "ground"] as const;

export function ProfileHeader({ profile, totals, isOwner = false }: { profile: Pick<PublicProfile, "ign" | "displayName" | "avatarUrl">; totals: ProfileTotals; isOwner?: boolean }) {
  const items = [
    { n: totals.gamesStarted, label: totals.gamesStarted === 1 ? "game started" : "games started" },
    { n: totals.gamesComplete, label: "at 100%" },
    { n: totals.thingsDone, label: totals.thingsDone === 1 ? "thing done" : "things done" },
  ];
  return (
    <section aria-labelledby="profile-name" data-pf="panel" className={PANEL}>
      <div className="relative h-21 overflow-hidden [border-bottom:var(--band-rule,1px_solid_var(--border))] [background:var(--band)] sm:h-28">
        {/* Shown only by looks that draw a scene (Yoshi); hidden everywhere else. */}
        {BAND_SCENE.map((part) => (
          <span key={part} aria-hidden="true" data-pf-scene={part} className="hidden" />
        ))}
      </div>
      <div className="px-4 pb-4 sm:grid sm:grid-cols-[auto_1fr_auto] sm:items-end sm:gap-x-5 sm:px-5 sm:pb-5">
        <ProfileAvatar
          name={profile.displayName}
          url={profile.avatarUrl}
          data-pf="avatar"
          className={cn(
            "-mt-10.5 size-21 rounded-(--avatar-radius,9999px) border-4 border-(--surface) shadow-[0_0_0_1px_var(--border)] sm:-mt-13 sm:size-26",
            "in-data-[preset=smw]:border-3 in-data-[preset=smw]:border-(--border) in-data-[preset=smw]:shadow-[0_4px_0_var(--border)]",
          )}
          textClassName="text-[calc(32px*var(--initials-scale,1))] sm:text-[calc(40px*var(--initials-scale,1))]"
        />
        <div className="min-w-0 pt-1 sm:pt-3">
          <h1 id="profile-name" className={cn("m-0 text-[calc(26px*var(--display-size,1))] leading-[1.2] tracking-[0.01em] wrap-anywhere sm:text-[calc(32px*var(--display-size,1))]", DISPLAY)}>
            {profile.displayName}
          </h1>
          {/* Elden Ring: a gold rule with a diamond under the name (docs/design/profile.html, `.ornament`). */}
          <svg aria-hidden="true" viewBox="0 0 150 10" className="mt-1.5 hidden h-2.5 w-[150px] text-(--accent) in-data-[preset=souls]:block">
            <path d="M0 5h58M92 5h58" stroke="currentColor" />
            <path d="M75 1l4 4-4 4-4-4z" fill="currentColor" />
            <circle cx="64" cy="5" r="1.4" fill="currentColor" />
            <circle cx="86" cy="5" r="1.4" fill="currentColor" />
          </svg>
          <p className="mt-0.5 text-[15px] text-(--muted)">@{profile.ign}</p>
        </div>
        {isOwner && (
          <div className="mt-3 flex items-center gap-2 sm:mt-0">
            <Link
              href="/settings/profile"
              data-pf="edit"
              className="inline-flex h-9 items-center rounded-(--radius-control) border border-(--accent) bg-(--accent) px-4 text-sm font-semibold text-(--on-accent) no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent) in-data-[preset=smw]:border-3 in-data-[preset=smw]:border-(--border) in-data-[preset=smw]:font-bold in-data-[preset=smw]:shadow-[0_3px_0_var(--border)]"
            >
              Edit profile
            </Link>
          </div>
        )}
        <dl className="col-span-full mt-3 flex flex-wrap gap-2 sm:mt-4">
          {items.map((item) => (
            <div
              key={item.label}
              data-pf="total"
              className="flex flex-[1_1_30%] flex-col-reverse rounded-[calc(var(--radius-card)*0.6)] bg-(--total-bg,var(--surface-2)) px-2.5 py-2 sm:flex-[1_1_140px] sm:px-3.5 sm:py-2.5 in-data-[preset=smw]:rounded-[10px] in-data-[preset=smw]:border-3 in-data-[preset=smw]:border-(--border)"
            >
              <dt className="text-[13px] text-(--total-text,var(--muted))">{item.label}</dt>
              <dd className="m-0 font-(family-name:--font-number) text-lg leading-[1.2] font-bold tabular-nums sm:text-[22px] in-data-[preset=smw]:text-[11px] in-data-[preset=smw]:leading-[1.6] in-data-[preset=smw]:font-normal sm:in-data-[preset=smw]:text-sm">
                {item.n.toLocaleString("en-US")}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
