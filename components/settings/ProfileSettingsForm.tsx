"use client";

import Link from "next/link";
import { startTransition, useActionState, useState, type FormEvent, type ReactNode } from "react";

import { updateProfileSettings, type SettingsState, type SettingsValues } from "@/app/(account)/settings/profile/actions";
import { Panel } from "@/components/profile/Panel";
import { ProfileAvatar } from "@/components/profile/ProfileAvatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { IGN_CHANGE_DAYS } from "@/lib/profiles/ign-change";
import { BIO_MAX, bioLength, DISPLAY_NAME_MAX, IGN_MAX, IGN_MIN } from "@/lib/safety/profile-fields";
import { cn } from "@/lib/utils";

/** Inputs in the profile's tokens (the default look is dark). */
const FIELD = "border-(--border) bg-(--surface-2) text-(--text) focus-visible:border-(--accent) focus-visible:ring-(--accent)/35";
/** Error text on the white settings page (2026-12-08): passes 4.5:1 on `surface` and `surface-2`. */
const ERROR_TEXT = "text-[#B42318]";

/**
 * The settings form (phase 0.5, step 3). Fields are controlled and the form
 * submits through onSubmit, so React never resets them after a save; after a
 * save they take the saved (trimmed) values.
 */
export function ProfileSettingsForm({
  initial,
  photoUrl,
  ignLockedUntil,
}: {
  initial: SettingsValues;
  /** The sign-in photo, shown in the preview unless initials are chosen. */
  photoUrl: string | null;
  /** "January 2, 2027" while the 30-day lock is on, else null (worked out on the server). */
  ignLockedUntil: string | null;
}) {
  const [state, formAction, pending] = useActionState<SettingsState, FormData>(updateProfileSettings, { values: initial });
  const [values, setValues] = useState(initial);
  const [seen, setSeen] = useState(state);
  if (state !== seen) {
    setSeen(state);
    if (state.saved) setValues(state.values);
  }

  const set = <K extends keyof SettingsValues>(key: K, value: SettingsValues[K]) => setValues((v) => ({ ...v, [key]: value }));
  const unchanged = (Object.keys(values) as (keyof SettingsValues)[]).every((key) => values[key] === state.values[key]);
  const nextChange = ignLockedUntil;
  // Count what the server checks: trimmed, with single-character line breaks.
  const bioCount = bioLength(values.bio.replace(/\r\n?/g, "\n").trim());

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => formAction(data));
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4 sm:gap-5" noValidate>
      {state.formError && (
        <p role="alert" className={cn("m-0 rounded-lg border border-current/40 px-3 py-2 text-sm", ERROR_TEXT)}>
          {state.formError}
        </p>
      )}

      <Panel id="settings-profile" title="Profile">
        <div className="flex flex-col gap-5">
          <Field id="displayName" label="Display name" hint="Shown at the top of your profile." error={state.fieldErrors?.displayName}>
            <Input
              id="displayName"
              name="displayName"
              value={values.displayName}
              onChange={(e) => set("displayName", e.target.value)}
              maxLength={DISPLAY_NAME_MAX}
              autoComplete="nickname"
              required
              aria-invalid={state.fieldErrors?.displayName ? true : undefined}
              aria-describedby="displayName-hint displayName-error"
              className={cn("h-10", FIELD)}
            />
          </Field>

          <Field
            id="ign"
            label="IGN (in-game name)"
            hint={
              nextChange
                ? `You changed your IGN recently. You can change it again on ${nextChange}.`
                : `${IGN_MIN}–${IGN_MAX} letters, numbers or underscores. You can change it once every ${IGN_CHANGE_DAYS} days. Your profile moves to the new address, the old one stops working, and anyone can take your old IGN.`
            }
            error={state.fieldErrors?.ign}
          >
            <div className={cn("flex h-10 items-center rounded-lg border has-focus-visible:ring-3", FIELD, "has-focus-visible:border-(--accent) has-focus-visible:ring-(--accent)/35", nextChange && "opacity-70")}>
              <span aria-hidden="true" className="pl-2.5 text-(--muted)">/u/</span>
              <input
                id="ign"
                name="ign"
                value={values.ign}
                onChange={(e) => set("ign", e.target.value)}
                readOnly={Boolean(nextChange)}
                maxLength={IGN_MAX}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                autoComplete="username"
                required
                aria-invalid={state.fieldErrors?.ign ? true : undefined}
                aria-describedby="ign-hint ign-error"
                className="h-full min-w-0 flex-1 bg-transparent pr-2.5 text-base outline-none read-only:cursor-not-allowed md:text-sm"
              />
            </div>
          </Field>

          <Field
            id="bio"
            label="Bio"
            hint={<span className={cn("tabular-nums", bioCount > BIO_MAX && ERROR_TEXT)}>{bioCount} / {BIO_MAX}</span>}
            hintFirst
            error={state.fieldErrors?.bio}
          >
            <Textarea
              id="bio"
              name="bio"
              value={values.bio}
              onChange={(e) => set("bio", e.target.value)}
              rows={4}
              placeholder="What are you playing? What are you hunting for?"
              aria-invalid={state.fieldErrors?.bio ? true : undefined}
              aria-describedby="bio-hint bio-error"
              className={cn("min-h-24 placeholder:text-(--muted)", FIELD)}
            />
          </Field>
        </div>
      </Panel>

      <Panel id="settings-photo" title="Photo">
        <div className="flex items-center gap-4">
          <ProfileAvatar
            name={values.displayName.trim() || initial.displayName}
            url={values.useInitials ? null : photoUrl}
            className="size-14 border-2 border-(--surface) shadow-[0_0_0_1px_var(--border)]"
            textClassName="text-xl"
          />
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex items-center gap-3">
              <Switch
                id="useInitials"
                name="useInitials"
                checked={values.useInitials}
                onCheckedChange={(checked) => set("useInitials", checked)}
                aria-labelledby="useInitials-label"
                aria-describedby="useInitials-hint"
                className="data-checked:bg-(--accent) data-unchecked:bg-(--border) focus-visible:border-(--accent) focus-visible:ring-(--accent)/35"
              />
              <Label id="useInitials-label" htmlFor="useInitials">Use initials instead of my photo</Label>
            </div>
            <p id="useInitials-hint" className="m-0 text-sm text-(--muted)">
              {photoUrl ? "Your photo comes from your Google account and updates each time you sign in." : "There's no photo on your Google account, so your initials are shown."}
            </p>
          </div>
        </div>
      </Panel>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button type="submit" size="lg" disabled={pending} className="h-11 rounded-(--radius-control) bg-(--accent) px-6 text-base font-bold text-(--on-accent) hover:bg-(--accent)/90 focus-visible:ring-(--accent)/50">
          {pending ? "Saving…" : "Save changes"}
        </Button>
        <p role="status" className="m-0 text-sm text-(--muted)">
          {state.saved && unchanged && !pending ? (
            <>
              Saved.{" "}
              <Link href={`/u/${state.values.ign}`} className="font-semibold text-(--accent) underline-offset-4 hover:underline">
                View my profile
              </Link>
            </>
          ) : null}
        </p>
      </div>
    </form>
  );
}

function Field({
  id,
  label,
  hint,
  hintFirst = false,
  error,
  children,
}: {
  id: string;
  label: string;
  hint: ReactNode;
  /** Put the hint beside the label (the bio's character count). */
  hintFirst?: boolean;
  error?: string;
  children: ReactNode;
}) {
  const hintEl = (
    <p id={`${id}-hint`} className="m-0 text-sm text-(--muted)">
      {hint}
    </p>
  );
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <Label htmlFor={id}>{label}</Label>
        {hintFirst && hintEl}
      </div>
      {children}
      {!hintFirst && hintEl}
      <p id={`${id}-error`} className={cn("m-0 text-sm empty:hidden", ERROR_TEXT)} aria-live="polite">
        {error}
      </p>
    </div>
  );
}
