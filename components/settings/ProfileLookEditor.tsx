"use client";

import Link from "next/link";
import { useState, useTransition, type CSSProperties, type ReactNode } from "react";

import { saveProfileLook } from "@/app/(account)/settings/profile/actions";
import { Panel } from "@/components/profile/Panel";
import { Button } from "@/components/ui/button";
import { LIGHT_PRESETS, PROFILE_PRESET_NAMES, PROFILE_PRESETS, type ProfilePreset } from "@/lib/profiles/theme";
import { profileTokens, tokensToStyle } from "@/lib/themes/tokens";
import { cn } from "@/lib/utils";

/** shadcn's destructive red is too dark on the default surface; this passes 4.5:1 (as in the other settings panels). */
const ERROR_TEXT = "text-[#FF8F85]";

/**
 * "Look" in /settings/profile (phase 0.5 step 5): the profile preset, saved on
 * its own like the showcase. Each choice shows a small swatch drawn from the
 * preset's own tokens. Below, a live preview (#27): the player's real profile
 * (`preview`, rendered on the server as <ProfileBody>) in the chosen, unsaved
 * look. Accent, background, font and section order join this panel later and
 * feed the same preview.
 */
export function ProfileLookEditor({ initial, ign, preview }: { initial: { preset: ProfilePreset }; ign: string; preview: ReactNode }) {
  const [preset, setPreset] = useState(initial.preset);
  const [seen, setSeen] = useState(initial.preset);
  const [status, setStatus] = useState<{ kind: "saved" | "error"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  // A save refreshes the page: take the server's value.
  if (initial.preset !== seen) {
    setSeen(initial.preset);
    setPreset(initial.preset);
  }
  const dirty = preset !== initial.preset;

  const save = () =>
    startTransition(async () => {
      const result = await saveProfileLook({ preset });
      setStatus(result.ok ? { kind: "saved", text: "Look saved." } : { kind: "error", text: result.error });
    });

  return (
    <Panel id="settings-look" title="Look">
      <div className="flex flex-col gap-4">
        <fieldset className="m-0 flex flex-col gap-2.5 border-0 p-0">
          <legend className="mb-2.5 p-0 text-sm text-(--muted)">The style of your public profile. Your checklists keep each game&apos;s own look.</legend>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {PROFILE_PRESETS.map((p) => (
              <PresetOption
                key={p}
                preset={p}
                checked={preset === p}
                onSelect={() => {
                  setStatus(null);
                  setPreset(p);
                }}
              />
            ))}
          </div>
        </fieldset>

        <LivePreview preset={preset}>{preview}</LivePreview>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Button
            type="button"
            size="lg"
            disabled={pending || !dirty}
            onClick={save}
            className="h-11 rounded-(--radius-control) bg-(--accent) px-6 text-base font-bold text-(--on-accent) hover:bg-(--accent)/90 focus-visible:ring-(--accent)/50"
          >
            {pending ? "Saving…" : "Save look"}
          </Button>
          <p role="status" className={cn("m-0 text-sm", status?.kind === "error" ? ERROR_TEXT : "text-(--muted)")}>
            {status?.kind === "saved" && !dirty ? (
              <>
                {status.text}{" "}
                <Link href={`/u/${ign}`} className="font-semibold text-(--accent) underline-offset-4 hover:underline">
                  View my profile
                </Link>
              </>
            ) : status?.kind === "error" ? (
              status.text
            ) : null}
          </p>
        </div>
      </div>
    </Panel>
  );
}

/**
 * The profile in miniature, in the chosen look. Tokens are set on this element
 * only (never :root), so the settings page keeps its own look. `inert`: no
 * focus, no clicks, and (with aria-hidden) nothing read twice by screen
 * readers; the outer box still scrolls. Zoomed out on desktop so the whole width fits.
 */
function LivePreview({ preset, children }: { preset: ProfilePreset; children: ReactNode }) {
  return (
    <figure className="m-0 flex flex-col gap-2">
      <figcaption className="text-sm text-(--muted)">Preview: how visitors will see your profile. Nothing changes until you save.</figcaption>
      <div data-profile-preview className="max-h-[420px] overflow-y-auto overscroll-contain rounded-[calc(var(--radius-card)*0.6)] border border-(--border) sm:max-h-[480px]">
        <div
          inert
          aria-hidden="true"
          data-preset={preset}
          data-tone={LIGHT_PRESETS.has(preset) ? "light" : "dark"}
          style={tokensToStyle(profileTokens(preset)) as CSSProperties}
          className="bg-(--bg) bg-(image:--pattern-image) bg-(size:--pattern-size) font-(family-name:--font-body) text-(--text) [zoom:0.8] sm:[zoom:0.55]"
        >
          {/* The site header as it looks on the profile (same .site-header styles, tokens from the preset). */}
          <div className="site-header">
            <div className="mx-auto flex h-12 w-full max-w-[1040px] items-center gap-2 px-4 font-[family-name:var(--font-display,var(--font-heading))] text-[calc(17px*var(--display-size,1))] [font-weight:var(--display-weight,800)] [text-transform:var(--wordmark-case,none)] tracking-tight">
              <svg aria-hidden="true" width="22" height="22" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="22" height="22" rx="7" />
                <path d="M9 14.5l3.5 3.5L19.5 10.5" />
              </svg>
              Polymaths
            </div>
          </div>
          <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-4 px-4 pt-4 pb-6 text-(length:--body-size) sm:gap-5 sm:pt-5">{children}</div>
        </div>
      </div>
    </figure>
  );
}

/** A radio card: a mini profile (band, avatar dot, panel) in the preset's colours, and its name. */
function PresetOption({ preset, checked, onSelect }: { preset: ProfilePreset; checked: boolean; onSelect: () => void }) {
  const t = profileTokens(preset);
  return (
    <label
      className={cn(
        "flex cursor-pointer items-center gap-3 rounded-[calc(var(--radius-card)*0.6)] border-2 bg-(--surface-2) p-2.5 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--accent)",
        checked ? "border-(--accent)" : "border-(--border) hover:border-(--muted)",
      )}
    >
      <input type="radio" name="profile-preset" value={preset} checked={checked} onChange={onSelect} className="sr-only" />
      <span
        aria-hidden="true"
        className="relative h-12 w-18 shrink-0 overflow-hidden rounded-md border"
        style={{ background: t.bg, borderColor: t.border }}
      >
        <span className="absolute inset-x-0 top-0 h-4" style={{ background: t.band }} />
        <span className="absolute top-2.5 left-2 size-4 rounded-full border-2" style={{ background: t.accent, borderColor: t.surface }} />
        <span className="absolute right-1.5 bottom-1.5 left-1.5 h-3 rounded-sm" style={{ background: t.surface, boxShadow: `inset 0 0 0 1px ${t.border}` }} />
      </span>
      <span className="min-w-0 flex-1 text-[15px] font-semibold">{PROFILE_PRESET_NAMES[preset]}</span>
      <span
        aria-hidden="true"
        className={cn("grid size-5 shrink-0 place-items-center rounded-full border-2", checked ? "border-(--accent) bg-(--accent)" : "border-(--muted)")}
      >
        {checked && <span className="size-2 rounded-full bg-(--on-accent)" />}
      </span>
    </label>
  );
}
