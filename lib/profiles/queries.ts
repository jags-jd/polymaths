import "server-only";

import { cache } from "react";

import type { ShowcaseRow } from "@/lib/profiles/showcase";
import { parseProfileTheme, type ProfileTheme } from "@/lib/profiles/theme";
import { IGN_MAX, IGN_MIN, IGN_PATTERN } from "@/lib/safety/profile-fields";
import { createClient } from "@/lib/supabase/server";

/** What anyone may see of a player (profiles are public; RLS allows reads). */
export type PublicProfile = {
  id: string;
  ign: string;
  displayName: string;
  bio: string;
  /** The photo to show, or null for initials (none, or the player chose initials). */
  avatarUrl: string | null;
  /** ISO timestamp of onboarding, for "Playing since". */
  createdAt: string;
  /** The profile's look (preset, …), already checked: unknown values read as the default. */
  theme: ProfileTheme;
};

/**
 * The profile with this IGN, ignoring case (the column is citext), or null.
 * Per request (`cache()`), so a page and its metadata share one query.
 * A string that can't be an IGN is answered without asking the database.
 */
export const getProfileByIgn = cache(async (ign: string): Promise<PublicProfile | null> => {
  if (ign.length < IGN_MIN || ign.length > IGN_MAX || !IGN_PATTERN.test(ign)) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, ign, display_name, bio, avatar_url, use_initials, created_at, theme")
    .eq("ign", ign)
    .maybeSingle();
  if (error) throw new Error(`Could not load profile: ${error.message}`);
  if (!data) return null;
  return {
    id: data.id,
    ign: data.ign,
    displayName: data.display_name,
    bio: data.bio,
    // "Use initials instead of my photo" always wins (scope decision).
    avatarUrl: data.use_initials ? null : data.avatar_url,
    createdAt: data.created_at,
    theme: parseProfileTheme(data.theme),
  };
});

/** A player's chosen showcase rows (public read), in position order. Empty until they choose. */
export async function getShowcaseRows(userId: string): Promise<ShowcaseRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("showcase")
    .select("achievement_id, position, featured")
    .eq("user_id", userId)
    .order("position");
  if (error) throw new Error(`Could not load showcase: ${error.message}`);
  return data;
}
