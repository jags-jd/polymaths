import { NextResponse, type NextRequest } from "next/server";

import { safeNextPath } from "@/lib/auth/safe-next";
import { createClient } from "@/lib/supabase/server";

/**
 * OAuth callback. Supabase sends the user here with a one-time `code`
 * (PKCE); exchanging it sets the session cookies. New players go to
 * onboarding; returning players go to `next` (or home).
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const next = safeNextPath(searchParams.get("next"));

  // The provider reports errors (e.g. the user pressed Cancel) as query params.
  if (!code) return NextResponse.redirect(new URL("/login?error=cancelled", origin));

  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) return NextResponse.redirect(new URL("/login?error=callback", origin));

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, avatar_url, use_initials")
    .eq("id", data.user.id)
    .maybeSingle();

  // The provider's photo URL changes when the player changes their photo, so
  // it's refreshed on every sign-in (docs/decisions/2026-12-03-public-profiles-scope.md),
  // unless the player chose initials: then no photo is stored at all.
  // Best effort: a failure here must not block signing in.
  const avatarUrl = providerAvatarUrl(data.user.user_metadata);
  if (profile && !profile.use_initials && avatarUrl && avatarUrl !== profile.avatar_url) {
    await supabase.from("profiles").update({ avatar_url: avatarUrl }).eq("id", data.user.id);
  }

  return NextResponse.redirect(new URL(profile ? next : "/onboarding", origin));
}

function providerAvatarUrl(meta: Record<string, unknown> | undefined): string | null {
  const url = meta?.avatar_url ?? meta?.picture;
  return typeof url === "string" && url.startsWith("https://") ? url : null;
}
