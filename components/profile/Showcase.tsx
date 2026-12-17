"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";

import { AchievementBadge } from "@/components/profile/AchievementBadge";
import { TrophyImage } from "@/components/profile/TrophyImage";
import { heroImageStyle } from "@/lib/games/hero";
import type { CardArt, Hero } from "@/lib/games/load";
import type { ShowcaseCard } from "@/lib/profiles/showcase";
import { TIER_CARD_MUTED, TIER_CARD_TEXT, TIER_CARDS, TIER_COLORS, TIER_INK } from "@/lib/themes/tokens";
import { cn } from "@/lib/utils";

/**
 * The profile showcase, "trophy case" (docs/decisions/2026-12-03-profile-achievements.md):
 * featured achievements as a full-width hero, one at a time, each in its
 * game's look (a platinum shows its game's hero image, "Poster", Jan
 * 2026-12-08); with 2–4 it's a carousel (arrows, dots, "2 / 4", swipe, arrow
 * keys) that never moves by itself. CSS scroll-snap, no carousel package.
 * Below, the shelf: 4 across on desktop, 2 on phones, "tier plates" with
 * Jan's trophy images. Design: docs/design/showcase-options.html. The paper
 * looks (Jan, 2026-12-17) restyle the hero and the shelf in
 * app/profile-looks.css (`data-pf` hooks): Big type makes the shelf a ruled
 * list, Player card stickers, Sticker sheet tiles.
 * Between them, the card row (Jan, 2026-12-14): every earned achievement with
 * a custom card, as the whole portrait card, 4 across (2 on phones), up to 16.
 *
 * Spoiler cards ("Spoiler · Gold · Elden Ring · tap to reveal") follow the
 * viewer's progress (worked out on the server); a reveal lasts for this visit.
 */

const TIER_WORD = { bronze: "Bronze", silver: "Silver", gold: "Gold", platinum: "Platinum" } as const;

export function Showcase({ cards }: { cards: readonly ShowcaseCard[] }) {
  const [revealed, setRevealed] = useState<ReadonlySet<string>>(new Set());
  const reveal = useCallback((id: string) => setRevealed((r) => new Set(r).add(id)), []);
  const isHidden = (card: ShowcaseCard) => card.hidden && !revealed.has(card.id);

  const featured = cards.filter((c) => c.featured && !c.card);
  const carded = cards.filter((c) => c.card);
  const shelf = cards.filter((c) => !c.featured && !c.card);

  return (
    <div className="flex flex-col gap-3 sm:gap-3.5">
      {featured.length > 0 && <Hero cards={featured} isHidden={isHidden} reveal={reveal} />}
      {carded.length > 0 && (
        <ul aria-label="Cards" className="m-0 grid list-none grid-cols-2 gap-2.5 p-0 sm:grid-cols-4 sm:gap-3">
          {carded.map((card) => (
            <li key={card.id} className="flex">
              {isHidden(card) ? <SpoilerCard card={card} onReveal={() => reveal(card.id)} /> : <AchievementCard card={card} art={card.card!} />}
            </li>
          ))}
        </ul>
      )}
      {shelf.length > 0 && (
        <ul aria-label="Shelf" data-pf="shelf" className="m-0 grid list-none grid-cols-2 gap-2.5 p-0 sm:grid-cols-4 sm:gap-3">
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
    <section data-pf="carousel" aria-roledescription="carousel" aria-label="Featured achievements" onKeyDown={many ? onKeyDown : undefined} className="relative">
      <div
        ref={track}
        data-pf="track"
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

// The hero is clipped by the carousel track, so its hover ring is drawn inside the border.
const HERO =
  "group relative isolate flex min-h-[230px] flex-col justify-end overflow-hidden rounded-[calc(var(--radius-card)*0.85)] border-2 border-(--hero-border) transition-[border-color,box-shadow] duration-200 hover:border-(--hero-edge) hover:shadow-[inset_0_0_0_2px_var(--hero-edge)] motion-reduce:transition-none sm:min-h-[280px]";

function heroVars(card: ShowcaseCard): CSSProperties {
  return { "--hero-border": card.look.border, "--hero-edge": TIER_CARDS[card.tier].edge } as CSSProperties;
}

/** One featured card; exported for the hero tool's live preview (/dev/heroes). */
export function HeroCard({ card }: { card: ShowcaseCard }) {
  return card.hero ? <PosterHero card={card} hero={card.hero} /> : <SolidHero card={card} />;
}

/**
 * A platinum achievement whose game has a hero image ("Poster", Jan 2026-12-08):
 * the image fills the card; the words sit on a solid dark box, never a gradient.
 */
function PosterHero({ card, hero }: { card: ShowcaseCard; hero: Hero }) {
  return (
    <article
      data-pf="hero-card"
      data-kind="poster"
      aria-label={`${TIER_WORD[card.tier]}: ${card.name}, ${card.gameTitle}`}
      className={cn(HERO, "p-3 text-white sm:p-5")}
      style={{ ...heroVars(card), background: card.look.deep }}
    >
      <div data-pf="hero-art" aria-hidden="true" className="absolute inset-0 -z-10 transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100">
        <Image src={hero.src} alt="" fill sizes="(min-width: 1180px) 1100px, 100vw" style={heroImageStyle(hero.crop)} />
      </div>
      <div data-pf="hero-caption" className="flex max-w-[340px] items-center gap-2.5 rounded-[10px] bg-[#0E0C0C]/90 p-2.5 pr-4 sm:max-w-[380px] sm:gap-3 sm:p-3 sm:pr-5">
        <TrophyImage tier={card.tier} sizes="48px" className="size-10 shrink-0 sm:size-12" />
        <HeroWords card={card} compact />
      </div>
    </article>
  );
}

/** Any other featured achievement (or a platinum before its image is added): the game's colour, solid. */
function SolidHero({ card }: { card: ShowcaseCard }) {
  return (
    <article
      data-pf="hero-card"
      data-kind="solid"
      aria-label={`${TIER_WORD[card.tier]}: ${card.name}, ${card.gameTitle}`}
      className={cn(HERO, "p-5 text-white sm:p-7")}
      style={{ ...heroVars(card), background: card.look.mid }}
    >
      <TrophyImage
        tier={card.tier}
        sizes="112px"
        className="absolute top-4 right-4 size-20 transition-transform duration-300 group-hover:-translate-y-1 group-hover:-rotate-3 motion-reduce:transition-none motion-reduce:group-hover:transform-none sm:top-5 sm:right-6 sm:size-28"
      />
      <div className="pr-20 sm:pr-32">
        <HeroWords card={card} />
      </div>
    </article>
  );
}

/** `compact`: the Poster's caption box, kept small so the hero image shows. */
function HeroWords({ card, compact = false }: { card: ShowcaseCard; compact?: boolean }) {
  const { look } = card;
  const title = compact
    ? look.pixel
      ? "text-[11px] leading-[1.6] sm:text-xs"
      : "text-[17px] leading-[1.15] font-bold tracking-[0.01em] sm:text-[19px]"
    : look.pixel
      ? "text-sm leading-[1.6] sm:text-base"
      : "text-[24px] leading-[1.12] font-bold tracking-[0.01em] sm:text-[30px]";
  return (
    <div className="flex min-w-0 flex-col items-start">
      <span
        className={cn("rounded-full font-extrabold tracking-[0.1em] uppercase", compact ? "mb-1 px-2 py-px text-[9.5px]" : "mb-2 px-2.5 py-0.5 text-[11px]")}
        style={{ background: TIER_COLORS[card.tier], color: TIER_INK }}
      >
        {TIER_WORD[card.tier]}
      </span>
      <h3 className={cn("m-0 max-w-[22ch]", title)} style={{ fontFamily: look.font, textTransform: look.uppercase ? "uppercase" : undefined }}>
        {card.name}
      </h3>
      <p className={cn("mb-0 text-white/80", compact ? "mt-0.5 text-xs sm:text-[13px]" : "mt-1.5 text-sm sm:text-[15px]")}>
        {card.gameTitle}
        {card.why && <> · {card.why}</>}
      </p>
    </div>
  );
}

function SpoilerHero({ card, onReveal }: { card: ShowcaseCard; onReveal: () => void }) {
  return (
    <button
      type="button"
      onClick={onReveal}
      aria-label={`Spoiler, ${TIER_WORD[card.tier]}, ${card.gameTitle}. Reveal`}
      className="relative isolate flex min-h-[230px] w-full cursor-pointer flex-col justify-end overflow-hidden rounded-[calc(var(--radius-card)*0.85)] border-2 border-(--border) bg-(--surface-2) p-5 text-left text-(--muted) outline-offset-2 hover:border-(--accent) focus-visible:outline-3 focus-visible:outline-(--accent) sm:min-h-[280px] sm:p-7"
    >
      <AchievementBadge name="spoiler" className="absolute top-5 right-5 size-16 sm:top-6 sm:right-7 sm:size-20" />
      <span className="m-0 font-(family-name:--font-display) text-[calc(24px*var(--display-size,1))] [font-weight:var(--display-weight,700)] [text-transform:var(--display-case,none)] text-(--text) sm:text-[calc(30px*var(--display-size,1))]">Spoiler</span>
      <span className="mt-2 text-sm sm:text-[15px]">
        {TIER_WORD[card.tier]} · {card.gameTitle} · tap to reveal
      </span>
    </button>
  );
}

// --- Card row ------------------------------------------------------------------

/**
 * A custom achievement card (lib/games/cards.ts): the whole portrait image,
 * which carries its own name and words. Hover: it lifts, tips and glows in the
 * tier's edge colour. Exported for the card tool's preview (/dev/cards).
 */
export function AchievementCard({ card, art }: { card: Pick<ShowcaseCard, "tier" | "name" | "gameTitle">; art: CardArt }) {
  return (
    <article
      data-pf="card"
      aria-label={`${TIER_WORD[card.tier]}: ${card.name}, ${card.gameTitle}`}
      className="group w-full transition-[translate,rotate,filter] duration-200 hover:drop-shadow-[0_10px_16px_var(--card-glow)] motion-safe:hover:-translate-y-1 motion-safe:hover:-rotate-1 motion-reduce:transition-none"
      style={{ "--card-glow": `color-mix(in srgb, ${TIER_CARDS[card.tier].edge} 55%, transparent)` } as CSSProperties}
    >
      <Image
        src={art.src}
        alt={art.alt}
        width={500}
        height={700}
        sizes="(min-width: 640px) 250px, 50vw"
        className="block aspect-[5/7] h-auto w-full rounded-[3.5%/2.5%] object-cover"
      />
    </article>
  );
}

function SpoilerCard({ card, onReveal }: { card: ShowcaseCard; onReveal: () => void }) {
  return (
    <button
      type="button"
      onClick={onReveal}
      data-pf="card-spoiler"
      aria-label={`Spoiler, ${TIER_WORD[card.tier]}, ${card.gameTitle}. Reveal`}
      className="flex aspect-[5/7] w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-[14px] border-[1.5px] border-dashed border-(--border) bg-(--surface-2) p-3 text-center text-(--muted) outline-offset-2 hover:border-(--accent) focus-visible:outline-3 focus-visible:outline-(--accent)"
    >
      <AchievementBadge name="spoiler" className="size-12 sm:size-14" />
      <span className="text-sm leading-[1.3] font-bold text-(--text)">Spoiler</span>
      <span className="text-xs">
        {TIER_WORD[card.tier]} · {card.gameTitle} · tap to reveal
      </span>
    </button>
  );
}

// --- Shelf ---------------------------------------------------------------------

/**
 * "Tier plates" (Jan, 2026-12-08; docs/design/showcase-options.html, shelf 1):
 * each tier has one look on every profile (TIER_CARDS). Hover: the border
 * firms up to the tier's edge colour and the card lifts.
 */
// Phones: the trophy sits above the words (two cards across leave no room beside them).
const TROPHY = "relative flex min-h-[96px] w-full flex-col items-start gap-2 rounded-[14px] border-[1.5px] p-3 sm:flex-row sm:items-center sm:gap-3 sm:px-3.5";

function Trophy({ card }: { card: ShowcaseCard }) {
  const plate = TIER_CARDS[card.tier];
  return (
    <article
      data-pf="plate"
      data-tier={card.tier}
      aria-label={`${TIER_WORD[card.tier]}: ${card.name}, ${card.gameTitle}`}
      className={cn(
        TROPHY,
        "group border-(--plate-soft) bg-(--plate-bg) transition-[border-color,box-shadow,translate] duration-150 hover:border-(--plate-edge) hover:shadow-[inset_0_0_0_1.5px_var(--plate-edge),0_8px_18px_-10px_var(--plate-edge)] motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none",
      )}
      style={{ "--plate-bg": plate.bg, "--plate-edge": plate.edge, "--plate-word": plate.word, "--plate-soft": `color-mix(in srgb, ${plate.edge} 45%, transparent)` } as CSSProperties}
    >
      <TrophyImage
        tier={card.tier}
        className="size-12 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-6 motion-reduce:transition-none motion-reduce:group-hover:transform-none sm:size-14"
      />
      <div data-pf="plate-words" className="flex min-w-0 flex-col gap-1.5">
        <h3 className="m-0 text-sm leading-[1.3] font-bold" style={{ color: TIER_CARD_TEXT }}>
          {card.name}
        </h3>
        <p className="m-0 text-xs" style={{ color: TIER_CARD_MUTED }}>
          <span data-pf="tier" className="font-bold" style={{ color: plate.word }}>
            {TIER_WORD[card.tier]}
          </span>
          <span data-pf="tier-dot"> · </span>
          <span data-pf="plate-game">{card.gameTitle}</span>
        </p>
      </div>
    </article>
  );
}

function SpoilerTrophy({ card, onReveal }: { card: ShowcaseCard; onReveal: () => void }) {
  return (
    <button
      type="button"
      onClick={onReveal}
      data-pf="plate-spoiler"
      aria-label={`Spoiler, ${TIER_WORD[card.tier]}, ${card.gameTitle}. Reveal`}
      className={cn(TROPHY, "cursor-pointer border-dashed border-(--border) bg-(--surface-2) text-left text-(--muted) outline-offset-2 hover:border-(--accent) focus-visible:outline-3 focus-visible:outline-(--accent)")}
    >
      <AchievementBadge name="spoiler" className="size-10 shrink-0 sm:size-12" />
      <span data-pf="plate-words" className="flex min-w-0 flex-col gap-1.5">
        <span className="text-sm leading-[1.3] font-bold text-(--text)">Spoiler</span>
        <span className="text-xs">
          {TIER_WORD[card.tier]} · {card.gameTitle} · tap to reveal
        </span>
      </span>
    </button>
  );
}
