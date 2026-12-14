"use client";

import { useState, useTransition } from "react";

import { removeCard, saveCard } from "@/app/dev/cards/actions";
import { Field, ImageDrop, LICENSES, Preview, without } from "@/components/dev/CoverCropper";
import { AchievementCard } from "@/components/profile/Showcase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { coverDetailsOf, EMPTY_COVER_DETAILS, type CoverDetails } from "@/lib/games/cover-image";
import { COVER_IMAGE_TYPES } from "@/lib/games/import";
import type { CardArt } from "@/lib/games/load";
import type { AchievementTier } from "@/lib/games/schema";
import { cn } from "@/lib/utils";

export type CardToolAchievement = {
  id: string;
  name: string;
  tier: AchievementTier;
  why: string | null;
  card: CardArt | null;
  /** The art manifest's `card-<id>` entry, minus the file name (blank when there's none). */
  details: CoverDetails;
};

export type CardToolGame = { slug: string; title: string; achievements: CardToolAchievement[] };

type Saved = { card: CardArt | null; details: CoverDetails };
type Picked = { file: File; url: string };

/**
 * The editor behind /dev/cards. Pick a game and one of its gold achievements;
 * drop (or choose) the card image and fill in where it came from (the art
 * policy). The previews are the real profile card at desktop and phone width.
 * Save writes it; Remove takes the card away (the achievement goes back to
 * the ordinary showcase).
 */
export function CardTool({ games }: { games: CardToolGame[] }) {
  const [slug, setSlug] = useState(games[0]?.slug ?? "");
  const [chosen, setChosen] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState<Record<string, Saved>>(() =>
    Object.fromEntries(games.flatMap((g) => g.achievements.map((a) => [keyOf(g.slug, a.id), { card: a.card, details: a.details }]))),
  );
  const [details, setDetails] = useState<Record<string, CoverDetails>>({});
  const [picked, setPicked] = useState<Record<string, Picked>>({});
  const [status, setStatus] = useState<{ kind: "ok" | "error"; lines: string[] } | null>(null);
  const [busy, startBusy] = useTransition();

  const game = games.find((g) => g.slug === slug);
  if (!game) return <p className="text-muted-foreground">No game has a gold achievement yet.</p>;
  const achievement = game.achievements.find((a) => a.id === chosen[slug]) ?? game.achievements[0]!;
  const key = keyOf(slug, achievement.id);

  const base = saved[key]!;
  const form = details[key] ?? (base.card ? base.details : { ...EMPTY_COVER_DETAILS, alt: `${achievement.name} card` });
  const image = picked[key];
  const art: CardArt | null = image ? { src: image.url, alt: form.alt } : base.card;
  const shown = { tier: achievement.tier, name: achievement.name, gameTitle: game.title };

  const dirty = (k: string) => picked[k] !== undefined || (details[k] !== undefined && !sameDetails(details[k]!, saved[k]!.details));
  const setField = (field: keyof CoverDetails, value: string) => {
    setStatus(null);
    setDetails((d) => ({ ...d, [key]: { ...form, [field]: value } }));
  };
  const pick = (file: File | undefined) => {
    if (!file) return;
    if (!(file.type in COVER_IMAGE_TYPES)) {
      setStatus({ kind: "error", lines: [`Use a PNG, JPEG, WebP or AVIF image (got ${file.type || "an unknown type"}).`] });
      return;
    }
    if (image) URL.revokeObjectURL(image.url);
    setStatus(null);
    setPicked((p) => ({ ...p, [key]: { file, url: URL.createObjectURL(file) } }));
  };
  const clearDrafts = () => {
    if (image) URL.revokeObjectURL(image.url);
    setPicked((p) => without(p, key));
    setDetails((d) => without(d, key));
  };

  function save() {
    const data = new FormData();
    data.set("slug", slug);
    data.set("achievement", achievement.id);
    for (const [field, value] of Object.entries(form)) data.set(field, value);
    if (image) data.set("image", image.file);
    startBusy(async () => {
      const result = await saveCard(data);
      if (!result.ok) {
        setStatus({ kind: "error", lines: result.problems });
        return;
      }
      setSaved((s) => ({ ...s, [key]: { card: { src: result.src, alt: result.item.alt }, details: coverDetailsOf(result.item) } }));
      clearDrafts();
      setStatus({ kind: "ok", lines: result.files.length ? ["Saved. Commit these to keep them:", ...result.files] : ["Nothing had changed."] });
    });
  }

  function remove() {
    if (!window.confirm(`Remove the card for “${achievement.name}”? It goes back to the ordinary showcase.`)) return;
    const data = new FormData();
    data.set("slug", slug);
    data.set("achievement", achievement.id);
    startBusy(async () => {
      const result = await removeCard(data);
      if (!result.ok) {
        setStatus({ kind: "error", lines: result.problems });
        return;
      }
      setSaved((s) => ({ ...s, [key]: { card: null, details: EMPTY_COVER_DETAILS } }));
      clearDrafts();
      setStatus({ kind: "ok", lines: ["Removed. Commit these to keep it that way:", ...result.files] });
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div role="tablist" aria-label="Game" className="flex flex-wrap gap-2">
        {games.map((g) => {
          const count = g.achievements.filter((a) => saved[keyOf(g.slug, a.id)]!.card).length;
          return (
            <button
              key={g.slug}
              role="tab"
              type="button"
              aria-selected={g.slug === slug}
              onClick={() => {
                setSlug(g.slug);
                setStatus(null);
              }}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-sm font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                g.slug === slug ? "border-foreground bg-foreground text-background" : "hover:bg-muted",
              )}
            >
              {g.title}
              <span className="ml-1.5 font-normal opacity-70">
                {count} / {g.achievements.length}
              </span>
              {g.achievements.some((a) => dirty(keyOf(g.slug, a.id))) && (
                <span className="ml-1.5" aria-label="(unsaved)">
                  •
                </span>
              )}
            </button>
          );
        })}
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-semibold">Gold achievement</legend>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
          {game.achievements.map((a) => {
            const k = keyOf(slug, a.id);
            const thumb = picked[k] ? { src: picked[k].url, alt: "" } : saved[k]!.card;
            const selected = a.id === achievement.id;
            return (
              <button
                key={a.id}
                type="button"
                aria-pressed={selected}
                onClick={() => {
                  setChosen((c) => ({ ...c, [slug]: a.id }));
                  setStatus(null);
                }}
                className={cn(
                  "flex flex-col gap-1.5 rounded-xl border-2 p-1.5 text-left text-xs outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  selected ? "border-foreground" : "border-transparent hover:bg-muted",
                )}
              >
                {thumb ? (
                  // eslint-disable-next-line @next/next/no-img-element -- a dev-only thumbnail, often a local blob: URL
                  <img src={thumb.src} alt="" className="aspect-[5/7] w-full rounded-md object-cover" />
                ) : (
                  <span className="grid aspect-[5/7] w-full place-items-center rounded-md border-2 border-dashed border-input text-muted-foreground">No card</span>
                )}
                <span className="font-semibold">
                  {a.name}
                  {dirty(k) && <span aria-label="(unsaved)"> •</span>}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="grid gap-8 lg:grid-cols-[1fr_auto]">
        <div className="flex flex-col gap-5">
          <ImageDrop
            key={key}
            hasCover={Boolean(base.card)}
            picked={image?.file ?? null}
            onPick={pick}
            hint="PNG, JPEG, WebP or AVIF, under 5 MB. A portrait card, 5 × 7 (e.g. 1200 × 1680); it's saved as WebP."
          />

          <fieldset className="flex flex-col gap-3">
            <legend className="mb-1 text-sm font-semibold">Where it came from</legend>
            <Field label="Alt text" hint="What the card shows, e.g. “Mario with a key: All secret exits”.">
              {(id) => <Input id={id} value={form.alt} onChange={(e) => setField("alt", e.target.value)} />}
            </Field>
            <Field label="Source URL" hint="The page any official art came from. Only our own art may leave it blank.">
              {(id) => <Input id={id} type="url" inputMode="url" placeholder="https://" value={form.source} onChange={(e) => setField("source", e.target.value)} />}
            </Field>
            <Field label="Owner" hint="Who owns the art, e.g. Nintendo (or Jan for your own).">
              {(id) => <Input id={id} value={form.owner} onChange={(e) => setField("owner", e.target.value)} />}
            </Field>
            <Field label="License">
              {(id) => (
                <select
                  id={id}
                  value={form.license}
                  onChange={(e) => setField("license", e.target.value)}
                  className="h-9 rounded-md border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  {LICENSES.map((l) => (
                    <option key={l.value} value={l.value}>
                      {l.label}
                    </option>
                  ))}
                </select>
              )}
            </Field>
          </fieldset>

          <div className="flex flex-wrap gap-2">
            <Button onClick={save} disabled={busy || !dirty(key) || !art}>
              {busy ? "Saving…" : "Save"}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setStatus(null);
                clearDrafts();
              }}
              disabled={busy || !dirty(key)}
            >
              Undo changes
            </Button>
            {base.card && (
              <Button variant="ghost" onClick={remove} disabled={busy} className="text-destructive">
                Remove card
              </Button>
            )}
          </div>
          <div role="status" className={cn("min-h-5 text-sm", status?.kind === "error" ? "text-destructive" : "text-muted-foreground")}>
            {status ? (
              <ul className="flex flex-col gap-0.5">
                {status.lines.map((line) => (
                  <li key={line} className="break-all">
                    {line}
                  </li>
                ))}
              </ul>
            ) : dirty(key) ? (
              "Unsaved changes."
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-start gap-6">
          <Preview label="Desktop">
            <div className="w-[245px]" inert>
              {art ? <AchievementCard card={shown} art={art} /> : <EmptyCard />}
            </div>
          </Preview>
          <Preview label="Phone">
            <div className="w-[170px]" inert>
              {art ? <AchievementCard card={shown} art={art} /> : <EmptyCard />}
            </div>
          </Preview>
        </div>
      </div>
    </div>
  );
}

function EmptyCard() {
  return (
    <div className="grid aspect-[5/7] w-full place-items-center rounded-[14px] border-2 border-dashed border-input p-3 text-center text-sm text-muted-foreground">
      No card yet: the achievement stays in the ordinary showcase.
    </div>
  );
}

function keyOf(slug: string, id: string): string {
  return `${slug}/${id}`;
}

function sameDetails(a: CoverDetails, b: CoverDetails): boolean {
  return a.alt === b.alt && a.source === b.source && a.owner === b.owner && a.license === b.license;
}
