import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { Showcase } from "@/components/profile/Showcase";
import type { ShowcaseCard } from "@/lib/profiles/showcase";
import { profileHero } from "@/lib/themes/tokens";

/** The card row sits between the featured hero and the shelf (Jan, 2026-12-14). */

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

describe("Showcase card row", () => {
  const html = renderToStaticMarkup(
    <Showcase
      cards={[
        base("featured-one", { featured: true }),
        base("shelf-one", { tier: "silver" }),
        base("carded-one", { card: { src: "/games/super-mario-world/card-0123456789.webp", alt: "Dragon Coin card" } }),
        base("carded-spoiler", { card: { src: "/games/super-mario-world/card-abcdef0123.webp", alt: "Special Zone card" }, hidden: true }),
      ]}
    />,
  );

  it("puts the cards between the hero and the shelf", () => {
    const hero = html.indexOf('aria-label="Featured achievements"');
    const cards = html.indexOf('aria-label="Cards"');
    const shelf = html.indexOf('aria-label="Shelf"');
    expect(hero).toBeGreaterThanOrEqual(0);
    expect(cards).toBeGreaterThan(hero);
    expect(shelf).toBeGreaterThan(cards);
  });

  it("shows the whole card image with its alt text, and a spoiler card face down", () => {
    const row = html.slice(html.indexOf('aria-label="Cards"'), html.indexOf('aria-label="Shelf"'));
    expect(row).toContain('alt="Dragon Coin card"');
    expect(row).toContain('aria-label="Gold: carded-one, Super Mario World"');
    expect(row).not.toContain("Special Zone card");
    expect(row).toContain("tap to reveal");
    expect(row).not.toContain("shelf-one");
  });
});
