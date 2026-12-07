"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";

import { AchievementBadge } from "@/components/profile/AchievementBadge";
import type { ShowcaseCard } from "@/lib/profiles/showcase";
import { TIER_COLORS, TIER_INK } from "@/lib/themes/tokens";
import { cn } from "@/lib/utils";

/**
 * The profile showcase, "trophy case" (docs/decisions/2026-12-03-profile-achievements.md):
 * featured achievements as a full-width hero, one at a time, each in its
 * game's look; with 2–4 it's a carousel (arrows, dots, "2 / 4", swipe, arrow
 * keys) that never moves by itself. CSS scroll-snap, no carousel package.
 * Below, the shelf: 4 across on desktop, 2 on phones, framed in tier colours.
 *
 * Spoiler cards ("Spoiler · Gold · Elden Ring · tap to reveal") follow the
 * viewer's progress (worked out on the server); a reveal lasts for this visit.
 */

const TIER_WORD = { bronze: "Bronze", silver: "Silver", gold: "Gold", platinum: "Platinum" } as const;

export function Showcase({ cards }: { cards: readonly ShowcaseCard[] }) {
  const [revealed, setRevealed] = useState<ReadonlySet<string>>(new Set());
  const reveal = useCallback((id: string) => setRevealed((r) => new Set(r).add(id)), []);
  const isHidden = (card: ShowcaseCard) => card.hidden && !revealed.has(card.id);

  const featured = cards.filter((c) => c.featured);
  const shelf = cards.filter((c) => !c.featured);

  return (
    <div className="flex flex-col gap-3 sm:gap-3.5">
      {featured.length > 0 && <Hero cards={featured} isHidden={isHidden} reveal={reveal} />}
      {shelf.length > 0 && (
        <ul aria-label="Shelf" className="m-0 grid list-none grid-cols-2 gap-2.5 p-0 sm:grid-cols-4 sm:gap-3">
          {shelf.map((card) => (
            <li key={card.id} className="flex">
              {isHidden(card) ? <SpoilerTrophy card={card} onReveal={() => reveal(card.id)} /> : <Trophy card={card} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// --- Featured carousel ---------------------------------------------------------

function Hero({ cards, isHidden, reveal }: { cards: readonly ShowcaseCard[]; isHidden: (c: ShowcaseCard) => boolean; reveal: (id: string) => void }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const many = cards.length > 1;

  // Follow swipes and scrolls: the slide nearest the left edge is current.
  useEffect(() => {
    const el = track.current;
    if (!el || !many) return;
    const onScroll = () => setIndex(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)));
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [many]);

  const go = (to: number) => {
    const el = track.current;
    if (!el) return;
    const next = Math.max(0, Math.min(cards.length - 1, to));
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: next * el.clientWidth, behavior: smooth ? "smooth" : "auto" });
    setIndex(next);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") go(index + 1);
    else if (e.key === "ArrowLeft") go(index - 1);
    else return;
    e.preventDefault();
  };

  return (
    <section aria-roledescription="carousel" aria-label="Featured achievements" onKeyDown={many ? onKeyDown : undefined} className="relative">
      <div
        ref={track}
        className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-[calc(var(--radius-card)*0.85)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {cards.map((card, i) => (
          <div
            key={card.id}
            role="group"
            aria-roledescription="slide"
            aria-label={many ? `${i + 1} of ${cards.length}` : undefined}
            inert={many && i !== index}
            className="w-full shrink-0 snap-start"
          >
            {isHidden(card) ? <SpoilerHero card={card} onReveal={() => reveal(card.id)} /> : <HeroCard card={card} />}
          </div>
        ))}
      </div>

      {many && (
        <div className="mt-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1">
            {cards.map((card, i) => (
              <button
                key={card.id}
                type="button"
                aria-label={`Show featured achievement ${i + 1}`}
                aria-current={i === index ? "true" : undefined}
                onClick={() => go(i)}
                className="grid size-6 place-items-center rounded-full outline-offset-1 focus-visible:outline-2 focus-visible:outline-(--accent)"
              >
                <span className={cn("block h-2 rounded-full transition-[width,background-color] motion-reduce:transition-none", i === index ? "w-5 bg-(--text)" : "w-2 bg-(--border)")} />
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <span aria-live="polite" className="font-(family-name:--font-number) text-sm text-(--muted) tabular-nums in-data-[preset=smw]:text-[11px] in-data-[preset=smw]:text-(--text)">
              {index + 1} / {cards.length}
            </span>
            <ArrowButton label="Previous featured achievement" disabled={index === 0} onClick={() => go(index - 1)} flip />
            <ArrowButton label="Next featured achievement" disabled={index === cards.length - 1} onClick={() => go(index + 1)} />
          </div>
        </div>
      )}
    </section>
  );
}

function ArrowButton({ label, disabled, onClick, flip }: { label: string; disabled: boolean; onClick: () => void; flip?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-9 place-items-center rounded-full border border-(--border) bg-(--surface-2) text-(--text) outline-offset-2 hover:border-(--accent) focus-visible:outline-2 focus-visible:outline-(--accent) disabled:opacity-40 disabled:hover:border-(--border) in-data-[preset=smw]:rounded-(--radius-control) in-data-[preset=smw]:border-3"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={cn("size-4", flip && "rotate-180")}>
        <path d="M9 5l7 7-7 7" />
      </svg>
    </button>
  );
}

const HERO = "relative isolate flex min-h-[220px] flex-col justify-end overflow-hidden rounded-[calc(var(--radius-card)*0.85)] border p-5 sm:min-h-[260px] sm:p-7";

function HeroCard({ card }: { card: ShowcaseCard }) {
  const tier = TIER_COLORS[card.tier];
  const { look } = card;
  return (
    <article
      aria-label={`${TIER_WORD[card.tier]}: ${card.name}, ${card.gameTitle}`}
      className={cn(HERO, "text-white")}
      style={{
        borderColor: look.border,
        background: `radial-gradient(120% 90% at 88% 8%, color-mix(in srgb, ${tier} 32%, transparent), transparent 55%), linear-gradient(160deg, ${look.mid}, ${look.deep} 78%)`,
      }}
    >
      <AchievementBadge name={card.badge} className="absolute top-5 right-5 size-16 sm:top-6 sm:right-7 sm:size-24" style={{ color: tier }} />
      <span
        className="mb-3 self-start rounded-full px-2.5 py-0.5 text-[11px] font-extrabold tracking-[0.1em] uppercase"
        style={{ background: tier, color: TIER_INK }}
      >
        {TIER_WORD[card.tier]}
      </span>
      <h3
        className={cn(
          "m-0 max-w-[22ch] pr-16 sm:pr-28",
          look.pixel ? "text-sm leading-[1.6] sm:text-base" : "text-[26px] leading-[1.12] font-bold tracking-[0.01em] sm:text-[34px]",
        )}
        style={{ fontFamily: look.font, textTransform: look.uppercase ? "uppercase" : undefined }}
      >
        {card.name}
      </h3>
      <p className="mt-2 mb-0 text-sm text-white/80 sm:text-[15px]">
        {card.gameTitle}
        {card.why && <> · {card.why}</>}
      </p>
    </article>
  );
}

function SpoilerHero({ card, onReveal }: { card: ShowcaseCard; onReveal: () => void }) {
  return (
    <button
      type="button"
      onClick={onReveal}
      aria-label={`Spoiler, ${TIER_WORD[card.tier]}, ${card.gameTitle}. Reveal`}
      className={cn(HERO, "w-full cursor-pointer border-(--border) bg-(--surface-2) text-left text-(--muted) outline-offset-2 hover:border-(--accent) focus-visible:outline-3 focus-visible:outline-(--accent)")}
    >
      <AchievementBadge name="spoiler" className="absolute top-5 right-5 size-16 sm:top-6 sm:right-7 sm:size-20" />
      <span className="m-0 font-(family-name:--font-display) text-[calc(24px*var(--display-size,1))] [font-weight:var(--display-weight,700)] [text-transform:var(--display-case,none)] text-(--text) sm:text-[calc(30px*var(--display-size,1))]">Spoiler</span>
      <span className="mt-2 text-sm sm:text-[15px]">
        {TIER_WORD[card.tier]} · {card.gameTitle} · tap to reveal
      </span>
    </button>
  );
}

// --- Shelf ---------------------------------------------------------------------

// Super Mario World: brown frames on the save file's cream (docs/design/profile.html, `.trophy`).
const TROPHY =
  "flex min-h-[122px] w-full flex-col gap-1.5 rounded-[min(12px,var(--radius-card))] border bg-(--surface-2) p-3.5 in-data-[preset=smw]:border-3 in-data-[preset=smw]:border-(--border)! in-data-[preset=smw]:bg-(--surface)";

function Trophy({ card }: { card: ShowcaseCard }) {
  const tier = TIER_COLORS[card.tier];
  return (
    <article
      aria-label={`${TIER_WORD[card.tier]}: ${card.name}, ${card.gameTitle}`}
      className={TROPHY}
      style={{ "--tier": tier, "--tier-ink": TIER_INK, borderColor: `color-mix(in srgb, ${tier} 55%, var(--border))` } as CSSProperties}
    >
      {/* On a light preset the tier colours are too faint as lines: a tier disc with a dark glyph instead (SMW mockup). */}
      <span className="self-start text-(--tier) in-data-[tone=light]:rounded-full in-data-[tone=light]:bg-(--tier) in-data-[tone=light]:p-1.5 in-data-[tone=light]:text-(--tier-ink)">
        <AchievementBadge name={card.badge} className="block size-[26px] in-data-[tone=light]:size-5" />
      </span>
      <h3 className="m-0 text-sm leading-[1.3] font-bold">{card.name}</h3>
      <p className="mt-auto mb-0 text-xs text-(--muted)">
        <span className="font-bold text-(--tier) in-data-[tone=light]:text-(--text)">{TIER_WORD[card.tier]}</span> · {card.gameTitle}
      </p>
    </article>
  );
}

function SpoilerTrophy({ card, onReveal }: { card: ShowcaseCard; onReveal: () => void }) {
  return (
    <button
      type="button"
      onClick={onReveal}
      aria-label={`Spoiler, ${TIER_WORD[card.tier]}, ${card.gameTitle}. Reveal`}
      className={cn(TROPHY, "cursor-pointer border-(--border) text-left text-(--muted) outline-offset-2 hover:border-(--accent) focus-visible:outline-3 focus-visible:outline-(--accent)")}
    >
      <AchievementBadge name="spoiler" className="size-[26px]" />
      <span className="text-sm leading-[1.3] font-bold text-(--text)">Spoiler</span>
      <span className="mt-auto text-xs">
        {TIER_WORD[card.tier]} · {card.gameTitle} · tap to reveal
      </span>
    </button>
  );
}
