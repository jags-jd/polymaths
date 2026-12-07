"use client";

import Link from "next/link";
import { useState, useTransition } from "react";

import { saveProfileLook } from "@/app/(account)/settings/profile/actions";
import { Panel } from "@/components/profile/Panel";
import { Button } from "@/components/ui/button";
import { PROFILE_PRESET_NAMES, PROFILE_PRESETS, type ProfilePreset } from "@/lib/profiles/theme";
import { profileTokens } from "@/lib/themes/tokens";
import { cn } from "@/lib/utils";

/** shadcn's destructive red is too dark on the default surface; this passes 4.5:1 (as in the other settings panels). */
const ERROR_TEXT = "text-[#FF8F85]";

/**
 * "Look" in /settings/profile (phase 0.5 step 5): the profile preset, saved on
 * its own like the showcase. Each choice shows a small swatch drawn from the
 * preset's own tokens. The live preview (#27), accent, background, font and
 * section order join this panel later.
 */
export function ProfileLookEditor({ initial, ign }: { initial: { preset: ProfilePreset }; ign: string }) {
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
