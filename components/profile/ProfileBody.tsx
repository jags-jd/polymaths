import { Fragment, type ReactNode } from "react";

import { GameBoxes } from "@/components/profile/GameBoxes";
import { Panel } from "@/components/profile/Panel";
import { ProfileHeader } from "@/components/profile/ProfileHeader";
import { Showcase } from "@/components/profile/Showcase";
import type { GameSummary } from "@/lib/games/my-games";
import type { PublicProfile } from "@/lib/profiles/queries";
import type { ShowcaseCard } from "@/lib/profiles/showcase";
import { playingSince, type ProfileTotals } from "@/lib/profiles/summary";
import type { ProfileSection } from "@/lib/profiles/theme";

export type ProfileBodyProps = {
  profile: Pick<PublicProfile, "ign" | "displayName" | "bio" | "avatarUrl" | "createdAt">;
  totals: ProfileTotals;
  /** Started games, in profile order. */
  games: readonly GameSummary[];
  cards: readonly ShowcaseCard[];
  isOwner: boolean;
};

/** The profile split into its pieces: the hero, and each section on its own (so the preview can reorder them). */
export type ProfileParts = { header: ReactNode; sections: Record<ProfileSection, ReactNode> };

/**
 * Everything on a public profile under the site header: the hero, then the
 * sections (showcase, games, about) in the player's order (#31;
 * docs/design/profile.html). Shared by `/u/[ign]` and the live preview in
 * settings (#27), so the preview is the real thing in miniature. Styled only
 * by the profile tokens and `data-preset` of whatever wraps it.
 */
export function ProfileBody({ order, ...props }: ProfileBodyProps & { order: readonly ProfileSection[] }) {
  return <OrderedProfile parts={profileParts(props)} order={order} />;
}

/** The parts in this order, in real DOM order (so reading and tab order match what's shown). */
export function OrderedProfile({ parts, order }: { parts: ProfileParts; order: readonly ProfileSection[] }) {
  return (
    <>
      {parts.header}
      {order.map((section) => (
        <Fragment key={section}>{parts.sections[section]}</Fragment>
      ))}
    </>
  );
}

export function profileParts({ profile, totals, games, cards, isOwner }: ProfileBodyProps): ProfileParts {
  return {
    header: <ProfileHeader profile={profile} totals={totals} isOwner={isOwner} />,
    sections: {
      showcase: (
        <Panel id="profile-showcase" title="Showcase" count={cards.length > 0 ? `${cards.length} ${cards.length === 1 ? "achievement" : "achievements"}` : undefined}>
          {cards.length > 0 ? (
            <Showcase cards={cards} />
          ) : (
            <p className="m-0 text-(--muted)">
              {isOwner ? "Your best achievements show here as you earn them." : `${profile.displayName} hasn't earned an achievement yet.`}
            </p>
          )}
        </Panel>
      ),
      games: (
        <Panel id="profile-games" title="Games" count={games.length}>
          {games.length > 0 ? (
            <GameBoxes ign={profile.ign} ownerName={profile.displayName} games={games} />
          ) : (
            <p className="m-0 text-(--muted)">{profile.displayName} hasn&apos;t started a game yet.</p>
          )}
        </Panel>
      ),
      bio: (
        <Panel id="profile-about" title="About">
          {/* Plain text only (CLAUDE.md principle 6); line breaks kept. */}
          {profile.bio && <p className="m-0 max-w-[64ch] whitespace-pre-line">{profile.bio}</p>}
          <p className={profile.bio ? "mt-3 mb-0 text-sm text-(--muted)" : "m-0 text-sm text-(--muted)"}>{playingSince(profile.createdAt)}</p>
        </Panel>
      ),
    },
  };
}
