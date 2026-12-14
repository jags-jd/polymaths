import { games, registry } from "@/data/games/registry";
import heroes from "@/data/heroes.json";
import { canHaveCard, cardArtKey } from "@/lib/games/cards";
import { DEFAULT_COVER_CROP, type CoverCrop } from "@/lib/games/cover";
import { DEFAULT_HERO_CROP, type HeroCrop } from "@/lib/games/hero";
import { parseItemId } from "@/lib/games/ids";
import type { Entry, Game, Section, Trackable } from "@/lib/games/schema";

/**
 * Looking up games and items. The database doesn't know the game data, so the
 * progress server actions must resolve every item through here before writing.
 */

export function listGames(): readonly Game[] {
  return games;
}

/**
 * Whether a game has a checklist page. Every game does since the shared
 * layouts (phase 0.4); kept as the one place to hide a game if ever needed.
 */
export function hasPage(game: Game): boolean {
  return game.sections.length > 0;
}

export function getGame(slug: string): Game | null {
  return games.find((game) => game.slug === slug) ?? null;
}

export type Cover = { src: string; alt: string; crop: CoverCrop };

/**
 * A game's box art (the art manifest's `cover` entry) and how it's cropped
 * (`cover.json`), or null when it has none and the placeholder shows.
 */
export function getCover(game: Pick<Game, "slug">): Cover | null {
  const entry = registry.find((r) => r.game.slug === game.slug);
  const art = entry?.art.cover;
  if (!entry || !art) return null;
  return { src: `/games/${game.slug}/${art.file}`, alt: art.alt, crop: entry.cover ?? DEFAULT_COVER_CROP };
}

export type Hero = { src: string; alt: string; crop: HeroCrop };

const heroCrops: Partial<Record<string, HeroCrop>> = heroes;

/**
 * A game's platinum hero image (the art manifest's `hero` entry) and how it's
 * framed (`data/heroes.json`), or null when it has none. See lib/games/hero.ts.
 */
export function getHero(game: Pick<Game, "slug">): Hero | null {
  const art = registry.find((r) => r.game.slug === game.slug)?.art.hero;
  if (!art) return null;
  return { src: `/games/${game.slug}/${art.file}`, alt: art.alt, crop: heroCrops[game.slug] ?? DEFAULT_HERO_CROP };
}

export type CardArt = { src: string; alt: string };

/**
 * An achievement's custom card (the art manifest's `card-<achievement id>`
 * entry), or null when it has none. Only achievements that may have a card
 * count (lib/games/cards.ts).
 */
export function getCard(game: Pick<Game, "slug" | "achievements">, achievementId: string): CardArt | null {
  const achievement = game.achievements?.find((a) => a.id === achievementId);
  if (!achievement || !canHaveCard(achievement)) return null;
  const art = registry.find((r) => r.game.slug === game.slug)?.art[cardArtKey(achievementId)];
  if (!art) return null;
  return { src: `/games/${game.slug}/${art.file}`, alt: art.alt };
}

export type TrackableRef = {
  trackable: Trackable;
  entry: Entry;
  /** The section the entry sits in (directly or in its extras); null for goals. */
  section: Section | null;
};

const indexes = new WeakMap<Game, Map<string, TrackableRef>>();

function trackableIndex(game: Game): Map<string, TrackableRef> {
  let index = indexes.get(game);
  if (!index) {
    index = new Map();
    const add = (entry: Entry, section: Section | null) => {
      for (const trackable of entry.trackables) index!.set(trackable.id, { trackable, entry, section });
    };
    for (const section of game.sections) {
      for (const entry of section.entries) add(entry, section);
      for (const group of section.extras ?? []) for (const entry of group.entries) add(entry, section);
    }
    for (const entry of game.goals ?? []) add(entry, null);
    indexes.set(game, index);
  }
  return index;
}

/**
 * A live (not retired) trackable by ID, or null. Retired items can't be ticked.
 */
export function getTrackable(game: Game, trackableId: string): TrackableRef | null {
  const ref = trackableIndex(game).get(trackableId);
  if (!ref || ref.trackable.retired || ref.entry.retired) return null;
  return ref;
}

/**
 * Resolves a progress `item_id` (`<id>` or `<id>#<n>`) to a live trackable,
 * checking the pip suffix matches the kind and the pip number is in range.
 */
export function resolveItem(game: Game, itemId: string): (TrackableRef & { pip: number | null }) | null {
  const parsed = parseItemId(itemId);
  if (!parsed) return null;
  const ref = getTrackable(game, parsed.trackableId);
  if (!ref) return null;
  const { trackable } = ref;
  if (trackable.kind === "pips") {
    if (parsed.pip === null || parsed.pip > trackable.count) return null;
  } else if (parsed.pip !== null) {
    return null;
  }
  return { ...ref, pip: parsed.pip };
}
