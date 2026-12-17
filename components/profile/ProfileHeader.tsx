import Link from "next/link";

import { DISPLAY, PANEL } from "@/components/profile/Panel";
import { ProfileAvatar } from "@/components/profile/ProfileAvatar";
import type { PublicProfile } from "@/lib/profiles/queries";
import { completeNote, type ProfileTotals } from "@/lib/profiles/summary";
import { cn } from "@/lib/utils";

/**
 * The profile's hero: avatar, display name, IGN, the bio (plain text; it was
 * the "About" section until 2026-12-17), three totals, and for the owner
 * "Edit profile". No follower counts or Follow button until phase 0.6.
 *
 * One markup for every look. The paper looks (Big type, Player card, Sticker
 * sheet; Jan, 2026-12-17) arrange and dress it in app/profile-looks.css
 * through the `data-pf` hooks: Big type sets the name huge, Player card puts
 * it all on a red card, Sticker sheet makes the avatar a sticker. Parts only
 * one look shows (`kicker`, `note`) are hidden by default. The hidden
 * game looks keep their touches here and in app/globals.css (SMW frames,
 * the Elden Ring ornament, Yoshi's cut-paper band, `BAND_SCENE`).
 */
/** The Yoshi band's cut-paper pieces, back to front (app/globals.css, `[data-pf-scene]`). */
const BAND_SCENE = ["sun", "cloud-1", "cloud-2", "hill-1", "hill-2", "hill-3", "flower-1", "flower-2", "flower-3", "flower-4", "ground"] as const;

export function ProfileHeader({
  profile,
  totals,
  completed = [],
  isOwner = false,
}: {
  profile: Pick<PublicProfile, "ign" | "displayName" | "avatarUrl" | "bio">;
  totals: ProfileTotals;
  /** Titles of the games at 100%, for the handwritten note. */
  completed?: readonly string[];
  isOwner?: boolean;
}) {
  const items = [
    { key: "started", n: totals.gamesStarted, label: totals.gamesStarted === 1 ? "game started" : "games started" },
    { key: "complete", n: totals.gamesComplete, label: "at 100%" },
    { key: "done", n: totals.thingsDone, label: totals.thingsDone === 1 ? "thing done" : "things done" },
  ];
  const note = completeNote(completed);
  return (
    <section aria-labelledby="profile-name" data-pf="panel" data-hero="" className={PANEL}>
      <div data-pf="band" className="relative h-21 overflow-hidden [border-bottom:var(--band-rule,1px_solid_var(--border))] [background:var(--band)] sm:h-28">
        {/* Shown only by looks that draw a scene (Yoshi); hidden everywhere else. */}
        {BAND_SCENE.map((part) => (
          <span key={part} aria-hidden="true" data-pf-scene={part} className="hidden" />
        ))}
      </div>
      <div data-pf="hero-body" className="px-4 pb-4 sm:grid sm:grid-cols-[auto_1fr_auto] sm:items-end sm:gap-x-5 sm:px-5 sm:pb-5">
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
        <div data-pf="who" className="min-w-0 pt-1 sm:pt-3">
          <p data-pf="kicker" className="m-0 hidden">
            Player
          </p>
          <h1 id="profile-name" data-pf="name" className={cn("m-0 text-[calc(26px*var(--display-size,1))] leading-[1.2] tracking-[0.01em] wrap-anywhere sm:text-[calc(32px*var(--display-size,1))]", DISPLAY)}>
            {profile.displayName}
          </h1>
          {/* Elden Ring: a gold rule with a diamond under the name (docs/design/profile.html, `.ornament`). */}
          <svg aria-hidden="true" viewBox="0 0 150 10" className="mt-1.5 hidden h-2.5 w-[150px] text-(--accent) in-data-[preset=souls]:block">
            <path d="M0 5h58M92 5h58" stroke="currentColor" />
            <path d="M75 1l4 4-4 4-4-4z" fill="currentColor" />
            <circle cx="64" cy="5" r="1.4" fill="currentColor" />
            <circle cx="86" cy="5" r="1.4" fill="currentColor" />
          </svg>
          <p data-pf="ign" className="mt-0.5 mb-0 text-[15px] text-(--muted)">
            @{profile.ign}
          </p>
          {/* Plain text only (CLAUDE.md principle 6); line breaks kept. */}
          {profile.bio && (
            <p data-pf="bio" className="mt-2 mb-0 max-w-[64ch] whitespace-pre-line">
              {profile.bio}
            </p>
          )}
        </div>
        {isOwner && (
          <div data-pf="edit-wrap" className="mt-3 flex items-center gap-2 sm:mt-0">
            <Link
              href="/settings/profile"
              data-pf="edit"
              className="inline-flex h-9 items-center rounded-(--radius-control) border border-(--accent) bg-(--accent) px-4 text-sm font-semibold text-(--on-accent) no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent) in-data-[preset=smw]:border-3 in-data-[preset=smw]:border-(--border) in-data-[preset=smw]:font-bold in-data-[preset=smw]:shadow-[0_3px_0_var(--border)]"
            >
              Edit profile
            </Link>
          </div>
        )}
        <ul data-pf="totals" aria-label="Totals" className="col-span-full m-0 mt-3 flex list-none flex-wrap gap-2 p-0 sm:mt-4">
          {items.map((item) => (
            <li
              key={item.key}
              data-pf="total"
              data-total={item.key}
              className="relative flex flex-[1_1_30%] flex-col rounded-[calc(var(--radius-card)*0.6)] bg-(--total-bg,var(--surface-2)) px-2.5 py-2 sm:flex-[1_1_140px] sm:px-3.5 sm:py-2.5 in-data-[preset=smw]:rounded-[10px] in-data-[preset=smw]:border-3 in-data-[preset=smw]:border-(--border)"
            >
              <span data-pf="total-n" className="font-(family-name:--font-number) text-lg leading-[1.2] font-bold tabular-nums sm:text-[22px] in-data-[preset=smw]:text-[11px] in-data-[preset=smw]:leading-[1.6] in-data-[preset=smw]:font-normal sm:in-data-[preset=smw]:text-sm">
                {item.n.toLocaleString("en-US")}
              </span>{" "}
              <span data-pf="total-label" className="text-[13px] text-(--total-text,var(--muted))">
                {item.label}
              </span>
              {item.key === "complete" && note && <Note text={note} />}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/**
 * A handwritten note with a drawn arrow pointing up at the "at 100%" total
 * (verdiqt.app's human voice; Jan, 2026-12-17). Decoration: the Games section
 * says the same, so screen readers skip it. Hidden unless a look shows it.
 */
function Note({ text }: { text: string }) {
  return (
    <span data-pf="note" aria-hidden="true" className="hidden">
      <svg data-pf="note-arrow" viewBox="0 0 64 52" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
        <path d="M58 48 C 44 42, 22 32, 10 8 M8 20 L9 6 L21 9" />
      </svg>
      {text}
    </span>
  );
}
