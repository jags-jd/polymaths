import type { CSSProperties, ReactNode } from "react";

import type { Achievement } from "@/lib/games/schema";
import { cn } from "@/lib/utils";

/**
 * Achievement badge icons: our own 24×24 line drawings (Jan, 2026-12-07:
 * "our own SVGs", so they're `"original"` art and stay forever). One per
 * `ACHIEVEMENT_BADGES` name in lib/games/schema.ts, plus `spoiler` for a
 * hidden card. They take `currentColor`, so the tier or game colours them.
 */

export type BadgeName = Achievement["badge"] | "spoiler";

const BADGES: Record<BadgeName, ReactNode> = {
  crown: (
    <>
      <path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 10H5z" />
      <path d="M5 21h14" />
    </>
  ),
  skull: (
    <>
      <path d="M12 3a8 8 0 0 0-8 8c0 2.6 1.2 4.6 3 5.7V21h10v-4.3c1.8-1.1 3-3.1 3-5.7a8 8 0 0 0-8-8z" />
      <circle cx="9" cy="11.5" r="1.6" />
      <circle cx="15" cy="11.5" r="1.6" />
      <path d="M10.5 21v-2.5M13.5 21v-2.5" />
    </>
  ),
  swords: <path d="M4 4l11 11M13 17l4-4M15 15l4.5 4.5M20 4L9 15M7 13l4 4M9 15l-4.5 4.5" />,
  flag: <path d="M5 21V4h12l-2.5 4 2.5 4H5" />,
  shield: (
    <>
      <path d="M12 3l7.5 3v5.5c0 4.4-3.1 7.8-7.5 9.5-4.4-1.7-7.5-5.1-7.5-9.5V6z" />
      <path d="M12 3v18" />
    </>
  ),
  star: <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />,
  flower: (
    <>
      <circle cx="12" cy="10" r="2.2" />
      <path d="M12 7.8C12 5 13.5 3.5 12 3s-2 2 0 4.8zM14.1 9.3c2.6-1 4.5-.4 4.6 1.2s-2.4 1-4.6-1.2zM13.3 12c1.6 2.3 1.8 4.3.3 4.7s-1.7-2.2-.3-4.7zM10.7 12c-1.4 2.5-1.2 5.1.3 4.7s1.3-2.4-.3-4.7zM9.9 9.3C7.7 11.5 5.2 12 5.3 10.5s2-2.2 4.6-1.2z" />
      <path d="M12 16.7V21M12 19c1.5-1.6 3-2 4.5-1.6" />
    </>
  ),
  suit: <path d="M8.5 3L3 6l2 4.5 3-1.2V21h8V9.3l3 1.2L21 6l-5.5-3c-.6 1.6-1.9 2.5-3.5 2.5S9.1 4.6 8.5 3z" />,
  seed: (
    <>
      <path d="M12 21v-8.5" />
      <path d="M12 12.5c0-4.2-3-6.5-7.5-6.5 0 4.2 3 6.5 7.5 6.5zM12 12.5c0-4.6 3-7.5 7.5-7.5 0 4.6-3 7.5-7.5 7.5z" />
    </>
  ),
  exit: (
    <>
      <path d="M6 21V3h11v18M3 21h18" />
      <circle cx="14" cy="12.5" r="1" />
    </>
  ),
  credits: (
    <>
      <path d="M4 10h16v10H4z" />
      <path d="M4 10l1.4-5.2L19.6 4 20 10M9.2 4.6L7.8 10M14.4 4.3L13 10" />
    </>
  ),
  coin: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5v9" />
    </>
  ),
  gem: <path d="M7 4h10l4 5-9 11L3 9zM3 9h18M10 4L8.5 9 12 20l3.5-11L14 4" />,
  book: <path d="M5 19.5V5a2 2 0 0 1 2-2h12v14H7a2 2 0 0 0-2 2.5A2 2 0 0 0 7 21h12v-4" />,
  music: (
    <>
      <path d="M9 18V5.5l11-2.5v12.5" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="17" cy="15.5" r="3" />
    </>
  ),
  key: (
    <>
      <circle cx="8" cy="15.5" r="4.5" />
      <path d="M11.2 12.3L20 3.5M16.5 7l3 3M14 9.5l2 2" />
    </>
  ),
  heart: <path d="M12 20s-8-4.6-8-10.3A4.3 4.3 0 0 1 12 7.5a4.3 4.3 0 0 1 8 2.2C20 15.4 12 20 12 20z" />,
  trophy: <path d="M8 3.5h8V9a4 4 0 0 1-8 0zM8 5.5H4.5c0 2.6 1.5 4.3 3.7 4.5M16 5.5h3.5c0 2.6-1.5 4.3-3.7 4.5M12 13v4M8 21h8M9.5 17h5v4" />,
  map: <path d="M3 6.5l6-3 6 3 6-3V18l-6 3-6-3-6 3zM9 3.5V18M15 6.5V21" />,
  fish: (
    <>
      <path d="M2.5 12c3-4.7 9-6 13.5-2l5-3v10l-5-3c-4.5 4-10.5 2.7-13.5-2z" />
      <circle cx="7.5" cy="11.3" r="0.9" />
    </>
  ),
  spoiler: <path d="M3 3l18 18M10.6 5.6A9 9 0 0 1 12 5.5c5 0 9 6.5 9 6.5a17 17 0 0 1-2.7 3.4M6.6 7.1C4.3 8.7 3 12 3 12s4 6.5 9 6.5a8.6 8.6 0 0 0 4.3-1.2M9.9 9.9a3 3 0 0 0 4.2 4.2" />,
};

export function AchievementBadge({ name, className, style }: { name: BadgeName; className?: string; style?: CSSProperties }) {
  return (
    <svg
      aria-hidden="true"
      style={style}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("block shrink-0", className)}
    >
      {BADGES[name]}
    </svg>
  );
}
