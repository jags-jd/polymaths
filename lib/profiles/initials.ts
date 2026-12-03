/**
 * Up to two initials for an avatar without a photo ("Kiko" → "K", "Sam Ito" → "SI").
 * Its own module so client components can import it without the game data.
 */
export function initials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => [...word][0]?.toUpperCase())
      .join("") || "?"
  );
}
