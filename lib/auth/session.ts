import "server-only";

import { connection } from "next/server";
import { cache } from "react";

import { parseProfileTheme, refusedAccent, type ProfileTheme } from "@/lib/profiles/theme";
import { createClient } from "@/lib/supabase/server";

/** The narrow view of the signed-in user that pages need. */
export type SessionUser = {
  id: string;
  /** Name from the OAuth provider, used to suggest a display name. */
  providerName: string | null;
  /** Avatar URL from the OAuth provider (avatars aren't uploaded; see spec). */
  providerAvatarUrl: string | null;
};

export type MyProfile = {
  id: string;
  ign: string;
  displayName: string;
  bio: string;
  /** The sign-in photo, kept even when `useInitials` hides it. Show `shownAvatarUrl`. */
  avatarUrl: string | null;
  /** "Use initials instead of my photo" (settings). */
  useInitials: boolean;
  /** The photo to show: null when the player chose initials. */
  shownAvatarUrl: string | null;
  /** ISO timestamp of the last IGN change, or null if never changed. */
  ignChangedAt: string | null;
  /** The profile's look, already checked (unknown values read as the default). */
  theme: ProfileTheme;
  /** A saved accent the saved look refuses (not in `theme`); settings asks the player to choose again. */
  refusedAccent: string | null;
  /** ISO timestamp of onboarding ("Playing since"). */
  createdAt: string;
};

function stringClaim(value: unknown): string | null {
  return typeof value === "string" && value.trim() !== "" ? value : null;
}

/**
 * The signed-in user, or null. Reads cookies, so callers must sit inside a
 * <Suspense> boundary (Cache Components). getClaims() verifies the JWT.
 */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  // getClaims() checks token expiry with Date.now(), so this must never run
  // during a prerender or runtime prefetch.
  await connection();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;

  const meta = (claims.user_metadata ?? {}) as Record<string, unknown>;
  return {
    id: claims.sub,
    providerName: stringClaim(meta.full_name) ?? stringClaim(meta.name),
    providerAvatarUrl: stringClaim(meta.avatar_url) ?? stringClaim(meta.picture),
  };
});

/** The signed-in user's profile, or null if signed out or not onboarded. */
export const getMyProfile = cache(async (): Promise<MyProfile | null> => {
  const user = await getSessionUser();
  if (!user) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, ign, display_name, bio, avatar_url, use_initials, ign_changed_at, theme, created_at")
    .eq("id", user.id)
    .maybeSingle();

  if (error) throw new Error(`Could not load profile: ${error.message}`);
  if (!data) return null;
  return {
    id: data.id,
    ign: data.ign,
    displayName: data.display_name,
    bio: data.bio,
    avatarUrl: data.avatar_url,
    useInitials: data.use_initials,
    shownAvatarUrl: data.use_initials ? null : data.avatar_url,
    ignChangedAt: data.ign_changed_at,
    theme: parseProfileTheme(data.theme),
    refusedAccent: refusedAccent(data.theme),
    createdAt: data.created_at,
  };
});
