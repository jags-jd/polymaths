import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** A profile section card (docs/design/profile.html, `.panel`): title, optional count, body. */
export function Panel({ id, title, count, children }: { id: string; title: string; count?: ReactNode; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className={PANEL}>
      <div className="flex items-baseline justify-between gap-3 px-4 pt-3.5 sm:px-5 sm:pt-4">
        <h2 id={id} className="m-0 font-(family-name:--font-display) text-xl leading-[1.3] font-bold tracking-[0.02em]">
          {title}
        </h2>
        {count !== undefined && <span className="font-(family-name:--font-display) text-sm text-(--muted) tabular-nums">{count}</span>}
      </div>
      <div className="px-4 pt-3 pb-4 sm:px-5 sm:pt-4 sm:pb-5">{children}</div>
    </section>
  );
}

export const PANEL = cn("overflow-hidden rounded-(--radius-card) border border-(--border) bg-(--surface) shadow-(--shadow-card)");
