"use client";

import Link from "next/link";
import { Fragment, useState, useTransition, type CSSProperties, type ReactNode } from "react";

import { saveProfileLook } from "@/app/(account)/settings/profile/actions";
import type { ProfileParts } from "@/components/profile/ProfileBody";
import { Logo } from "@/components/layout/Logo";
import { Panel } from "@/components/profile/Panel";
import { SectionOrderList } from "@/components/settings/SectionOrderList";
import { Button } from "@/components/ui/button";
import { LIGHT_PRESETS, PICKABLE_PRESETS, type PickablePreset, type ProfileSection, PROFILE_PRESET_NAMES } from "@/lib/profiles/theme";
import { profileTokens, tokensToStyle } from "@/lib/themes/tokens";
import { cn } from "@/lib/utils";

/** Error text on the white settings page (2026-12-08): passes 4.5:1 on `surface` and `surface-2`. */
const ERROR_TEXT = "text-[#B42318]";
type Look = { preset: PickablePreset; sectionOrder: ProfileSection[] };

/**
 * "Look" in /settings/profile (phase 0.5 step 5): the profile preset, saved on
 * its own like the showcase. Each choice shows a small swatch drawn from the
 * preset's own tokens, then the section order (#31). Below, a live preview
 * (#27): the player's real profile (`preview`, rendered on the server as
 * <ProfileBody>) in the chosen, unsaved look and order. Only the pickable
 * looks are offered, and nothing else (Jan, 2026-12-08: the accent,
 * background and font pickers were taken out).
 */
export function ProfileLookEditor({
  initial,
  ign,
  preview,
}: {
  initial: Look;
  ign: string;
  preview: ProfileParts;
}) {
  const [preset, setPreset] = useState(initial.preset);
  const [sectionOrder, setSectionOrder] = useState(initial.sectionOrder);
  const [seen, setSeen] = useState(initial);
  const [status, setStatus] = useState<{ kind: "saved" | "error"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  // A save refreshes the page: take the server's value.
  if (initial.preset !== seen.preset || initial.sectionOrder.join() !== seen.sectionOrder.join()) {
    setSeen(initial);
    setPreset(initial.preset);
    setSectionOrder(initial.sectionOrder);
  }

  const dirty = preset !== initial.preset || sectionOrder.join() !== initial.sectionOrder.join();

  const change = (update: () => void) => {
    setStatus(null);
    update();
  };

  const save = () =>
    startTransition(async () => {
      const result = await saveProfileLook({ preset, sectionOrder });
      setStatus(result.ok ? { kind: "saved", text: "Look saved." } : { kind: "error", text: result.error });
    });

  return (
    <Panel id="settings-look" title="Look">
      <div className="flex flex-col gap-4">
        <fieldset className="m-0 flex flex-col gap-2.5 border-0 p-0">
          <legend className="mb-2.5 p-0 text-sm text-(--muted)">The style of your public profile. Your checklists keep each game&apos;s own look.</legend>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {PICKABLE_PRESETS.map((p) => (
              <PresetOption
                key={p}
                preset={p}
                checked={preset === p}
                onSelect={() => change(() => setPreset(p))}
              />
            ))}
          </div>
        </fieldset>

        <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
          <legend className="mb-1 p-0 text-[15px] font-semibold">Section order</legend>
          <p className="m-0 text-sm text-(--muted)">Under your name, top to bottom. Drag by the handle, or use the arrows.</p>
          <SectionOrderList order={sectionOrder} onChange={(next) => change(() => setSectionOrder(next))} />
        </fieldset>

        <LivePreview preset={preset}>
          {preview.header}
          {sectionOrder.map((section) => (
            <Fragment key={section}>{preview.sections[section]}</Fragment>
          ))}
        </LivePreview>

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
          <p id="look-status" role="status" className={cn("m-0 text-sm", status?.kind === "error" ? ERROR_TEXT : "text-(--muted)")}>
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
function LivePreview({
  preset,
  children,
}: {
  preset: PickablePreset;
  children: ReactNode;
}) {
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
          className="overflow-x-clip bg-(--bg) bg-(image:--pattern-image) bg-(size:--pattern-size) bg-(position:--pattern-position) font-(family-name:--font-body) text-(--text) [zoom:0.8] sm:[zoom:0.55]"
        >
          {/* The site header, as on every page: the same white bar and logo whatever the preset. */}
          <div className="site-header">
            <div className="mx-auto flex h-12 w-full max-w-[1040px] items-center px-4">
              <Logo />
            </div>
          </div>
          <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-4 px-4 pt-4 pb-6 text-(length:--body-size) sm:gap-5 sm:pt-5">{children}</div>
        </div>
      </div>
    </figure>
  );
}

/** A radio card: a tiny drawing of the look (paper, and its header in miniature) and its name. */
function PresetOption({ preset, checked, onSelect }: { preset: PickablePreset; checked: boolean; onSelect: () => void }) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-center gap-3 rounded-[calc(var(--radius-card)*0.6)] border-2 bg-(--surface-2) p-2.5 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--accent)",
        checked ? "border-(--accent)" : "border-(--border) hover:border-(--muted)",
      )}
    >
      <input type="radio" name="profile-preset" value={preset} checked={checked} onChange={onSelect} className="sr-only" />
      <Swatch preset={preset} />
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

/** The look in miniature, drawn from its own tokens (docs/design/profile-default-options.html). */
function Swatch({ preset }: { preset: PickablePreset }) {
  const t = profileTokens(preset);
  const paper: CSSProperties = { backgroundColor: t.bg, backgroundImage: "radial-gradient(circle, rgba(22,21,26,.22) 0.8px, transparent 1px)", backgroundSize: "6px 6px" };
  return (
    <span aria-hidden="true" className="relative h-12 w-18 shrink-0 overflow-hidden rounded-md border" style={{ ...paper, borderColor: t.border }}>
      {preset === "default" && (
        <>
          {/* Big type: a huge name, a red full stop, a rule. */}
          <span className="absolute top-2 left-2 h-2.5 w-11 rounded-[2px]" style={{ background: t.text }} />
          <span className="absolute top-5.5 left-2 h-2.5 w-7 rounded-[2px]" style={{ background: t.text }} />
          <span className="absolute top-7 left-9.5 size-1.5 rounded-full" style={{ background: t.hot }} />
          <span className="absolute right-2 bottom-2.5 left-2 h-px" style={{ background: t.text }} />
        </>
      )}
      {preset === "card" && (
        <>
          {/* Player card: a red card on a cobalt edge, a white photo. */}
          <span className="absolute inset-x-1.5 top-2 h-7 rounded-[5px]" style={{ background: t.hot, boxShadow: `0 2px 0 ${t.cool}` }} />
          <span className="absolute top-3.5 left-3 size-4 rounded-full border-2 border-white" style={{ background: t.text }} />
          <span className="absolute top-4 right-3 size-3 rounded-full bg-white" />
        </>
      )}
      {preset === "stickers" && (
        <>
          {/* Sticker sheet: a sticker photo, chips with a hard ink shadow. */}
          <span className="absolute top-1.5 left-2 size-5 rounded-full" style={{ background: t.text, boxShadow: "0 0 0 2px #fff" }} />
          <span className="absolute bottom-2 left-2 h-3 w-6 rounded-[3px] border bg-white" style={{ borderColor: t.text, boxShadow: `0 1.5px 0 ${t.text}` }} />
          <span className="absolute right-2 bottom-2 h-3 w-6 rounded-[3px]" style={{ background: t.hot, boxShadow: "0 1.5px 0 #9c1216" }} />
        </>
      )}
    </span>
  );
}
