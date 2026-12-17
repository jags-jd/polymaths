import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { Showcase } from "@/components/profile/Showcase";
import type { ShowcaseCard } from "@/lib/profiles/showcase";
import { profileHero } from "@/lib/themes/tokens";

/** The shelf is the gold cards, below the featured hero (Jan, 2026-12-17; docs/decisions/2026-12-17-gold-card-shelf.md). */

const base = (id: string, over: Partial<ShowcaseCard> = {}): ShowcaseCard => ({
  id,
  name: id,
  tier: "gold",
  why: null,
  badge: "trophy",
  gameSlug: "super-mario-world",
  gameTitle: "Super Mario World",
  featured: false,
  look: profileHero({ slug: "super-mario-world", theme: "smw" } as never),
  hero: null,
  card: null,
  hidden: false,
  ...over,
});

describe("Showcase shelf", () => {
  const html = renderToStaticMarkup(
    <Showcase
      cards={[
        base("featured-one", { tier: "platinum", featured: true }),
        base("no-card-gold"),
        base("carded-one", { card: { src: "/games/super-mario-world/card-0123456789.webp", alt: "Dragon Coin card" } }),
        base("carded-spoiler", { card: { src: "/games/super-mario-world/card-abcdef0123.webp", alt: "Special Zone card" }, hidden: true }),
      ]}
    />,
  );
  const shelf = html.slice(html.indexOf('aria-label="Shelf"'));

  it("puts the shelf below the hero", () => {
    const hero = html.indexOf('aria-label="Featured achievements"');
    expect(hero).toBeGreaterThanOrEqual(0);
    expect(html.indexOf('aria-label="Shelf"')).toBeGreaterThan(hero);
  });

  it("shows each whole card image with its alt text, and a spoiler card face down", () => {
    expect(shelf).toContain('alt="Dragon Coin card"');
    expect(shelf).toContain('aria-label="Gold: carded-one, Super Mario World"');
    expect(shelf).not.toContain("Special Zone card");
    expect(shelf).toContain("tap to reveal");
  });

  it("never shows a gold without a card, and has no tier plates", () => {
    expect(html).not.toContain("no-card-gold");
    expect(html).not.toContain('data-pf="plate"');
  });
});
