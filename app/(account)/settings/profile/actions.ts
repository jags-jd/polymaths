"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { getMyProfile, getSessionUser } from "@/lib/auth/session";
import { listGames } from "@/lib/games/load";
import { checkShowcaseChoice, progressBySlug } from "@/lib/profiles/showcase";
import { mergeProfileTheme, profileLookInputSchema } from "@/lib/profiles/theme";
import { getPlayerProgressRows } from "@/lib/progress/queries";
import { profileSettingsSchema } from "@/lib/safety/profile-fields";
import type { Json } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";

export type SettingsValues = { displayName: string; ign: string; bio: string; useInitials: boolean };

export type SettingsState = {
  values: SettingsValues;
  fieldErrors?: { displayName?: string; ign?: string; bio?: string };
  formError?: string;
  /** Counts saves, so the form can announce each one (and reset its fields). */
  saved?: number;
};

const UNIQUE_VIOLATION = "23505";
/** Raised by the `limit_ign_changes` trigger (supabase/migrations/*_profile_settings.sql). */
const IGN_CHANGE_TOO_SOON = "PM429";

/**
 * Saves /settings/profile. RLS limits the update to the player's own row and
 * the column grants to the editable fields; the 30-day IGN rule is the
 * database's (the page only explains it).
 */
export async function updateProfileSettings(previous: SettingsState, formData: FormData): Promise<SettingsState> {
  const values: SettingsValues = {
    displayName: formData.get("displayName")?.toString() ?? "",
    ign: formData.get("ign")?.toString() ?? "",
    bio: formData.get("bio")?.toString() ?? "",
    useInitials: formData.get("useInitials") === "on",
  };

  const user = await getSessionUser();
  if (!user) redirect("/login?next=/settings/profile");
  const current = await getMyProfile();
  if (!current) redirect("/onboarding");

  // An unchanged IGN isn't checked again, so a name that became reserved later
  // never blocks saving the rest. Capitals count as a change (Jan).
  const ignUnchanged = values.ign.trim() === current.ign;
  const schema = ignUnchanged ? profileSettingsSchema.extend({ ign: z.string().trim() }) : profileSettingsSchema;
  const parsed = schema.safeParse(values);
  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error);
    return {
      values,
      fieldErrors: { displayName: fieldErrors.displayName?.[0], ign: fieldErrors.ign?.[0], bio: fieldErrors.bio?.[0] },
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .update({
      display_name: parsed.data.displayName,
      ign: parsed.data.ign,
      bio: parsed.data.bio,
      use_initials: parsed.data.useInitials,
      // Initials hide the photo from the API too, not just from our pages; the
      // sign-in callback leaves it alone while initials are on. Switching back
      // takes the photo from the current session.
      avatar_url: parsed.data.useInitials ? null : (httpsUrl(user.providerAvatarUrl) ?? current.avatarUrl),
    })
    .eq("id", user.id)
    .select("id");

  if (error) {
    if (error.code === UNIQUE_VIOLATION && error.message.includes("profiles_ign_key")) {
      return { values, fieldErrors: { ign: "That IGN is taken. Try another." } };
    }
    if (error.code === IGN_CHANGE_TOO_SOON) {
      return { values, fieldErrors: { ign: "You can change your IGN once every 30 days." } };
    }
    console.error(JSON.stringify({ event: "settings.update_failed", code: error.code }));
    return { values, formError: "We couldn't save your changes. Please try again." };
  }
  if (!data?.length) redirect("/onboarding");

  // The header shows the name, IGN and photo; drop the cached version.
  refresh();
  return { values: parsed.data, saved: (previous.saved ?? 0) + 1 };
}

function httpsUrl(url: string | null): string | null {
  return url?.startsWith("https://") ? url : null;
}

export type ShowcaseSaveResult = { ok: true } | { ok: false; error: string };

/**
 * Saves the showcase from /settings/profile: the whole list at once, through
 * `replace_showcase` (one transaction, runs as the player, RLS applies). The
 * database doesn't know the game data, so this checks first that every
 * achievement exists and is earned. An empty list goes back to the default
 * (your best automatically).
 */
export async function saveShowcase(choice: unknown): Promise<ShowcaseSaveResult> {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/settings/profile");

  const rows = await getPlayerProgressRows(user.id);
  const checked = checkShowcaseChoice(listGames(), progressBySlug(rows), choice);
  if (!checked.ok) return checked;

  const supabase = await createClient();
  const { error } = await supabase.rpc("replace_showcase", {
    items: checked.items.map((item) => ({ achievement_id: item.id, featured: item.featured })),
  });
  if (error) {
    console.error(JSON.stringify({ event: "showcase.save_failed", code: error.code }));
    return { ok: false, error: "We couldn't save your showcase. Please try again." };
  }
  refresh();
  return { ok: true };
}

export type LookSaveResult = { ok: true } | { ok: false; error: string };

/**
 * Saves the profile's look from /settings/profile (phase 0.5 step 5). The
 * choice is checked strictly (an unknown preset is refused, not fixed), then
 * merged into the stored theme so keys this version doesn't know survive.
 * RLS limits the update to the player's own row.
 */
export async function saveProfileLook(choice: unknown): Promise<LookSaveResult> {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/settings/profile");

  const parsed = profileLookInputSchema.safeParse(choice);
  if (!parsed.success) {
    // A refused accent says why (it names the colour and the ratio); anything else is a bad request.
    const accentIssue = parsed.error.issues.find((issue) => issue.code === "custom");
    return { ok: false, error: accentIssue?.message ?? "That look isn't available. Pick one of the presets." };
  }

  const supabase = await createClient();
  const { data: current, error: readError } = await supabase.from("profiles").select("theme").eq("id", user.id).maybeSingle();
  if (readError) {
    console.error(JSON.stringify({ event: "look.read_failed", code: readError.code }));
    return { ok: false, error: "We couldn't save your look. Please try again." };
  }
  if (!current) redirect("/onboarding");

  const { error } = await supabase
    .from("profiles")
    .update({ theme: mergeProfileTheme(current.theme, parsed.data) as { [key: string]: Json } })
    .eq("id", user.id);
  if (error) {
    console.error(JSON.stringify({ event: "look.save_failed", code: error.code }));
    return { ok: false, error: "We couldn't save your look. Please try again." };
  }
  // Settings and the profile show the saved look at once.
  refresh();
  return { ok: true };
}
