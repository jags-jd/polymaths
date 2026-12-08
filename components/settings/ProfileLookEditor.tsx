"use client";

import Link from "next/link";
import { Fragment, useState, useTransition, type CSSProperties, type ReactNode } from "react";

import { saveProfileLook } from "@/app/(account)/settings/profile/actions";
import type { ProfileParts } from "@/components/profile/ProfileBody";
import { Logo } from "@/components/layout/Logo";
import { Panel } from "@/components/profile/Panel";
import { SectionOrderList } from "@/components/settings/SectionOrderList";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  accentContrast,
  accentProblem,
  LIGHT_PRESETS,
  onAccentFor,
  PROFILE_BACKGROUND_NAMES,
  PROFILE_BACKGROUNDS,
  PROFILE_FONT_NAMES,
  PROFILE_FONTS,
  type ProfileBackground,
  type ProfileFont,
  type ProfileSection,
  PROFILE_PRESET_NAMES,
  PROFILE_PRESETS,
  type ProfilePreset,
} from "@/lib/profiles/theme";
import { profileTokens, tokensToStyle } from "@/lib/themes/tokens";
import { cn } from "@/lib/utils";

/** Error text on the white settings page (2026-12-08): passes 4.5:1 on `surface` and `surface-2`. */
const ERROR_TEXT = "text-[#B42318]";
/** As the other settings inputs. */
const FIELD = "border-(--border) bg-(--surface-2) text-(--text) focus-visible:border-(--accent) focus-visible:ring-(--accent)/35";

type Look = { preset: ProfilePreset; accentColor: string | null; background: ProfileBackground; font: ProfileFont; sectionOrder: ProfileSection[] };

/** `#RRGGBB` (a missing `#` is added), or null if it isn't a colour yet. */
function normalizeHex(text: string): string | null {
  const t = text.trim();
  const hex = t.startsWith("#") ? t : `#${t}`;
  return /^#[0-9a-fA-F]{6}$/.test(hex) ? hex.toUpperCase() : null;
}

/**
 * "Look" in /settings/profile (phase 0.5 step 5): the profile preset, saved on
 * its own like the showcase. Each choice shows a small swatch drawn from the
 * preset's own tokens. Below, a live preview (#27): the player's real profile
 * (`preview`, rendered on the server as <ProfileBody>) in the chosen, unsaved
 * look. The accent colour (#28) is refused, never adjusted, if it fails the
 * chosen preset: the reason shows and Save waits. The background pattern
 * (#29) is drawn in the preset's own pattern colour; the display font (#30)
 * changes titles only; the sections follow the dragged order (#31).
 */
export function ProfileLookEditor({
  initial,
  refusedAccent = null,
  ign,
  preview,
}: {
  initial: Look;
  /** A saved accent the saved look now refuses (it isn't in `initial`): we say so and offer a way out. */
  refusedAccent?: string | null;
  ign: string;
  preview: ProfileParts;
}) {
  const [preset, setPreset] = useState(initial.preset);
  // What's in the hex field; empty = the look's own accent.
  const [accentText, setAccentText] = useState(initial.accentColor ?? "");
  const [background, setBackground] = useState(initial.background);
  const [font, setFont] = useState(initial.font);
  const [sectionOrder, setSectionOrder] = useState(initial.sectionOrder);
  const [seen, setSeen] = useState(initial);
  const [status, setStatus] = useState<{ kind: "saved" | "error"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  // A save refreshes the page: take the server's value.
  if (
    initial.preset !== seen.preset ||
    initial.accentColor !== seen.accentColor ||
    initial.background !== seen.background ||
    initial.font !== seen.font ||
    initial.sectionOrder.join() !== seen.sectionOrder.join()
  ) {
    setSeen(initial);
    setPreset(initial.preset);
    setAccentText(initial.accentColor ?? "");
    setBackground(initial.background);
    setFont(initial.font);
    setSectionOrder(initial.sectionOrder);
  }

  const custom = accentText.trim() !== "";
  const accent = custom ? normalizeHex(accentText) : null;
  const accentError = custom && !accent ? "Use a colour like #7CE0C3." : accent ? accentProblem(preset, accent) : null;
  // Only an accent that passes reaches the preview.
  const previewAccent = accent && !accentError ? { color: accent, onAccent: onAccentFor(accent) } : undefined;
  // A refused accent is still stored: Save clears it, so there's always something to save.
  const dirty = refusedAccent !== null || preset !== initial.preset || (accent ?? null) !== initial.accentColor || (custom && !accent) || background !== initial.background || font !== initial.font || sectionOrder.join() !== initial.sectionOrder.join();

  const change = (update: () => void) => {
    setStatus(null);
    update();
  };

  const save = () =>
    startTransition(async () => {
      const result = await saveProfileLook({ preset, accentColor: accent, background, font, sectionOrder });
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
                onSelect={() => change(() => setPreset(p))}
              />
            ))}
          </div>
        </fieldset>

        <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
          <legend className="mb-1 p-0 text-[15px] font-semibold">Accent colour</legend>
          {refusedAccent && !custom && (
            <RefusedAccentNotice
              hex={refusedAccent}
              savedPreset={initial.preset}
              onKeep={(p) => change(() => { setPreset(p); setAccentText(refusedAccent); })}
              onEdit={() => change(() => setAccentText(refusedAccent))}
            />
          )}
          <p id="accent-hint" className="m-0 text-sm text-(--muted)">
            Your avatar, buttons and highlights. It needs 3:1 against the look&apos;s cards; one that doesn&apos;t is refused, never changed.
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <input
              type="color"
              aria-label="Accent colour picker"
              value={(accent ?? profileTokens(preset).accent!).toLowerCase()}
              onChange={(e) => change(() => setAccentText(e.target.value.toUpperCase()))}
              className="size-11 shrink-0 cursor-pointer appearance-none rounded-full border border-(--border) bg-(--surface-2) p-1 [&::-moz-color-swatch]:rounded-full [&::-moz-color-swatch]:border-0 [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0"
            />
            <div className="flex items-center gap-2">
              <Label htmlFor="accent-hex" className="text-sm">
                Hex
              </Label>
              <Input
                id="accent-hex"
                value={accentText}
                placeholder={profileTokens(preset).accent}
                onChange={(e) => change(() => setAccentText(e.target.value))}
                maxLength={7}
                spellCheck={false}
                autoComplete="off"
                aria-invalid={accentError ? true : undefined}
                aria-describedby="accent-hint accent-note"
                className={cn("h-11 w-28 font-mono uppercase", FIELD)}
              />
            </div>
            <Button
              type="button"
              variant="outline"
              disabled={!custom}
              onClick={() => change(() => setAccentText(""))}
              className="h-11 rounded-(--radius-control) border-(--border) bg-(--surface-2) px-4 text-(--text) hover:bg-(--surface)"
            >
              Use the look&apos;s own
            </Button>
          </div>
          <p id="accent-note" aria-live="polite" className={cn("m-0 text-sm", accentError ? ERROR_TEXT : "text-(--muted)")}>
            {accentError ??
              (accent
                ? `${(Math.floor(accentContrast(preset, accent) * 10) / 10).toFixed(1)}:1 against the ${PROFILE_PRESET_NAMES[preset]} cards.`
                : `The ${PROFILE_PRESET_NAMES[preset]} look's own accent.`)}
          </p>
        </fieldset>

        <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
          <legend className="mb-1 p-0 text-[15px] font-semibold">Background</legend>
          <p className="m-0 text-sm text-(--muted)">Behind your profile, in the look&apos;s own colours.</p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {PROFILE_BACKGROUNDS.map((b) => (
              <BackgroundOption key={b} preset={preset} background={b} checked={background === b} onSelect={() => change(() => setBackground(b))} />
            ))}
          </div>
        </fieldset>

        <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
          <legend className="mb-1 p-0 text-[15px] font-semibold">Display font</legend>
          <p className="m-0 text-sm text-(--muted)">Your name and the section titles. Everything else keeps the look&apos;s own text.</p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {PROFILE_FONTS.map((f) => (
              <FontOption key={f} preset={preset} font={f} checked={font === f} onSelect={() => change(() => setFont(f))} />
            ))}
          </div>
        </fieldset>

        <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
          <legend className="mb-1 p-0 text-[15px] font-semibold">Section order</legend>
          <p className="m-0 text-sm text-(--muted)">Under your name, top to bottom. Drag by the handle, or use the arrows.</p>
          <SectionOrderList order={sectionOrder} onChange={(next) => change(() => setSectionOrder(next))} />
        </fieldset>

        <LivePreview preset={preset} accent={previewAccent} background={background} font={font}>
          {preview.header}
          {sectionOrder.map((section) => (
            <Fragment key={section}>{preview.sections[section]}</Fragment>
          ))}
        </LivePreview>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Button
            type="button"
            size="lg"
            disabled={pending || !dirty || accentError !== null}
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
 * A saved accent the look no longer accepts (the Default look turned white on
 * 2026-12-08, so pale accents chosen on the old dark one stopped showing).
 * Refused, never adjusted (#28): we say why and offer the looks it still
 * passes on, editing it, or Save for the look's own.
 */
function RefusedAccentNotice({
  hex,
  savedPreset,
  onKeep,
  onEdit,
}: {
  hex: string;
  savedPreset: ProfilePreset;
  onKeep: (preset: ProfilePreset) => void;
  onEdit: () => void;
}) {
  const ratio = (Math.floor(accentContrast(savedPreset, hex) * 10) / 10).toFixed(1);
  const fits = PROFILE_PRESETS.filter((p) => accentProblem(p, hex) === null);
  const button = "h-9 rounded-(--radius-control) border-(--border) bg-(--surface) px-3 text-sm text-(--text) hover:bg-(--surface-2)";
  return (
    <div role="note" aria-label="Your saved accent" className="flex flex-col gap-2.5 rounded-(--radius-card) border border-(--border) bg-(--surface-2) p-3.5">
      <p className="m-0 flex items-start gap-2.5 text-sm">
        <span aria-hidden="true" className="mt-0.5 size-4 shrink-0 rounded-full border border-(--border)" style={{ background: hex }} />
        <span>
          Your saved accent <span className="font-mono font-semibold">{hex}</span> no longer shows: it&apos;s too faint on the {PROFILE_PRESET_NAMES[savedPreset]} look ({ratio}:1 against its cards; it needs 3:1), so your profile uses the look&apos;s own. Keep it on a look where it works, pick a darker colour, or press Save look to use the {PROFILE_PRESET_NAMES[savedPreset]} look&apos;s own.
        </span>
      </p>
      <div className="flex flex-wrap gap-2">
        {fits.map((p) => (
          <Button key={p} type="button" variant="outline" onClick={() => onKeep(p)} className={button}>
            Keep it on {PROFILE_PRESET_NAMES[p]}
          </Button>
        ))}
        <Button type="button" variant="outline" onClick={onEdit} className={button}>
          Pick a darker colour
        </Button>
      </div>
    </div>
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
  accent,
  background,
  font,
  children,
}: {
  preset: ProfilePreset;
  accent?: { color: string; onAccent: string };
  background: ProfileBackground;
  font: ProfileFont;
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
          style={tokensToStyle(profileTokens(preset, { accent, background, font })) as CSSProperties}
          className="bg-(--bg) bg-(image:--pattern-image) bg-(size:--pattern-size) bg-(position:--pattern-position) font-(family-name:--font-body) text-(--text) [zoom:0.8] sm:[zoom:0.55]"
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

/** A background tile: the pattern on the chosen preset's page colour, and its name. */
function BackgroundOption({
  preset,
  background,
  checked,
  onSelect,
}: {
  preset: ProfilePreset;
  background: ProfileBackground;
  checked: boolean;
  onSelect: () => void;
}) {
  return (
    <label
      className={cn(
        "flex cursor-pointer flex-col items-stretch gap-1.5 rounded-[calc(var(--radius-card)*0.6)] border-2 bg-(--surface-2) p-1.5 text-center has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--accent)",
        checked ? "border-(--accent)" : "border-(--border) hover:border-(--muted)",
      )}
    >
      <input type="radio" name="profile-background" value={background} checked={checked} onChange={onSelect} className="sr-only" />
      <span
        aria-hidden="true"
        data-background-swatch={background}
        className="block h-11 rounded-md border border-(--border) bg-(--bg) bg-(image:--pattern-image) bg-(size:--pattern-size) bg-(position:--pattern-position)"
        style={tokensToStyle(profileTokens(preset, { background })) as CSSProperties}
      />
      <span className="text-[13px] font-semibold">{PROFILE_BACKGROUND_NAMES[background]}</span>
    </label>
  );
}

/** A font tile: "Ag" in the font at the look's display size, weight and case, and its name. */
function FontOption({ preset, font, checked, onSelect }: { preset: ProfilePreset; font: ProfileFont; checked: boolean; onSelect: () => void }) {
  return (
    <label
      className={cn(
        "flex cursor-pointer flex-col items-stretch gap-1.5 rounded-[calc(var(--radius-card)*0.6)] border-2 bg-(--surface-2) p-1.5 text-center has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--accent)",
        checked ? "border-(--accent)" : "border-(--border) hover:border-(--muted)",
      )}
    >
      <input type="radio" name="profile-font" value={font} checked={checked} onChange={onSelect} className="sr-only" />
      <span
        aria-hidden="true"
        data-font-sample={font}
        className="grid h-11 place-items-center rounded-md border border-(--border) bg-(--surface) font-(family-name:--font-display) text-[calc(24px*var(--display-size,1))] leading-none text-(--text) [font-weight:var(--display-weight,700)] [text-transform:var(--display-case,none)]"
        style={tokensToStyle(profileTokens(preset, { font })) as CSSProperties}
      >
        Ag
      </span>
      <span className="text-[13px] font-semibold">{PROFILE_FONT_NAMES[font]}</span>
    </label>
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
