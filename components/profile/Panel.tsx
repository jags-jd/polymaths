import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * A profile section card (docs/design/profile.html, `.panel`): title, optional
 * count, body. Styled by the profile preset's tokens (`lib/themes/tokens.ts`,
 * PROFILE_TOKEN_NAMES); Super Mario World's title bar is a gold strip with a
 * brown rule (`[data-preset="smw"]`). `data-pf` marks the parts the Yoshi
 * look dresses up in app/globals.css (stitched seam, felt title label).
 */
export function Panel({ id, title, count, children }: { id: string; title: string; count?: ReactNode; children: ReactNode }) {
  return (
    <section aria-labelledby={id} data-pf="panel" className={PANEL}>
      <div
        data-pf="panel-head"
        className={cn(
          "flex items-baseline justify-between gap-3 bg-(--panel-head-bg) px-4 pt-3.5 text-(--panel-head-text) sm:px-5 sm:pt-4",
          "in-data-[preset=smw]:items-center in-data-[preset=smw]:border-b-3 in-data-[preset=smw]:border-(--panel-head-rule) in-data-[preset=smw]:pt-3 in-data-[preset=smw]:pb-2.5 sm:in-data-[preset=smw]:px-4",
        )}
      >
        <h2 id={id} className={cn("m-0 text-[calc(20px*var(--display-size,1))] leading-[1.3] tracking-[0.02em] [text-shadow:var(--title-shadow,none)]", DISPLAY)}>
          <span data-pf="label">{title}</span>
        </h2>
        {count !== undefined && (
          <span data-pf="count" className="font-(family-name:--font-number) text-sm text-(--muted) tabular-nums in-data-[preset=smw]:text-[10px] in-data-[preset=smw]:text-(--panel-head-text)">
            {count}
          </span>
        )}
      </div>
      <div data-pf="panel-body" className="px-4 pt-3 pb-4 sm:px-5 sm:pt-4 sm:pb-5 in-data-[preset=smw]:pt-4 sm:in-data-[preset=smw]:p-4">{children}</div>
    </section>
  );
}

export const PANEL = cn(
  "relative overflow-hidden rounded-(--radius-card) border-(length:--panel-border,1px) border-(--border) bg-(--surface) shadow-(--shadow-card)",
);

/**
 * Display lettering: the preset's display font at its own weight (Press Start
 * 2P has one, so it's never faked bold) and case (Elden Ring and FF7 Remake
 * are capitals). Sizes scale by `--display-size`.
 */
export const DISPLAY = "font-(family-name:--font-display) [font-weight:var(--display-weight,700)] [text-transform:var(--display-case,none)]";
