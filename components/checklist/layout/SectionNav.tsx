"use client";

import { Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useChecklist } from "@/components/checklist/ChecklistProvider";
import { FOCUS } from "@/components/checklist/layout/Trackables";
import { gameProgress, isComplete, sectionProgress } from "@/lib/games/progress";
import { cn } from "@/lib/utils";

/**
 * Jump to section — docs/spec.md: a row of section links showing each
 * section's progress, with a mark when complete. It sticks to the top of the
 * screen (60px tall; sticky group headings sit just below it), one swipeable
 * line at every width, led by the overall %. The section you're reading is
 * marked (`aria-current`) and kept in view in the line.
 */

/** The section whose top has passed this line (px below the nav) is the current one. */
const READING_LINE = 140;

function useCurrentSection(ids: string[]): string | null {
  const [current, setCurrent] = useState<string | null>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      let found: string | null = null;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= READING_LINE) found = id;
      }
      setCurrent(found);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [ids]);
  return current;
}

export function SectionNav() {
  const { game, progress } = useChecklist();
  const [ids] = useState(() => game.sections.map((s) => s.id));
  const current = useCurrentSection(ids);
  const line = useRef<HTMLDivElement>(null);
  const overall = gameProgress(game, progress);

  // Keep the current chip visible in the line, without scrolling the page.
  useEffect(() => {
    const box = line.current;
    const chip = current ? box?.querySelector<HTMLElement>(`[data-section="${current}"]`) : null;
    if (!box || !chip) return;
    const left = Math.max(0, chip.offsetLeft - box.clientWidth / 2 + chip.clientWidth / 2);
    box.scrollTo({ left, behavior: "smooth" });
  }, [current]);

  return (
    <nav aria-label="Sections" className="sticky top-0 z-20 -mx-4 bg-(--bg)/95 px-4 backdrop-blur-sm">
      <div ref={line} className="flex h-15 snap-x items-center gap-2 overflow-x-auto [scrollbar-width:none]">
        {/* Pinned to the left of the line; section chips scroll under it. */}
        <span className="sticky left-0 z-10 flex shrink-0 self-stretch items-center bg-(--bg) pr-2">
          <span className="inline-flex min-h-11 items-center rounded-(--radius-control) bg-(--accent) px-4 text-sm font-extrabold text-(--on-accent) tabular-nums">
            {overall.percent}%<span className="sr-only"> of the game done</span>
          </span>
        </span>
        {game.sections.map((section) => {
          const p = sectionProgress(section, progress);
          const complete = isComplete(p);
          const isCurrent = current === section.id;
          return (
            <a
              key={section.id}
              href={`#${section.id}`}
              data-section={section.id}
              aria-current={isCurrent ? "location" : undefined}
              className={cn(
                FOCUS,
                "inline-flex min-h-11 shrink-0 snap-start scroll-ml-24 items-center gap-2 rounded-(--radius-control) border-2 px-4 text-sm font-bold whitespace-nowrap text-(--text) no-underline transition-colors",
                isCurrent ? "border-(--accent) bg-(--surface-2)" : complete ? "border-(--accent)/60 bg-(--surface)" : "border-(--border) bg-(--surface) hover:border-(--accent)",
              )}
            >
              {complete && <Check aria-hidden="true" className="size-4 text-(--accent)" strokeWidth={3} />}
              {section.title}
              {complete && <span className="sr-only">(complete)</span>}
              <span className="text-(--accent) tabular-nums">{p.percent}%</span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}
