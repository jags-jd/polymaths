import { Fragment } from "react";

/**
 * Big type's ribbon (Jan, 2026-12-17; docs/design/profile-default-options.html,
 * B): the player's games as a tilted ink band across the page, after
 * verdiqt.app's marquee bands. It doesn't move. Repeated so it always runs
 * off both edges. Decoration: the Games section lists the same games, so
 * screen readers skip it. Hidden unless a look shows it (app/profile-looks.css).
 */
export function GameRibbon({ titles }: { titles: readonly string[] }) {
  if (titles.length === 0) return null;
  // Enough copies to cross a 1040px page at any title length.
  const copies = Math.max(2, Math.ceil(8 / titles.length));
  const run = Array.from({ length: copies }, () => titles).flat();
  return (
    <div data-pf="ribbon" aria-hidden="true" className="hidden">
      <div data-pf="ribbon-text">
        {run.map((title, i) => (
          <Fragment key={i}>
            {i > 0 && <span data-pf="ribbon-star">✦</span>}
            {title}
          </Fragment>
        ))}
      </div>
    </div>
  );
}
