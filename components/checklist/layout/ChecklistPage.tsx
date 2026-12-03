"use client";

import { useChecklist } from "@/components/checklist/ChecklistProvider";
import { ChecklistUiProvider } from "@/components/checklist/ChecklistUiProvider";
import { GoalsSection } from "@/components/checklist/layout/GoalsSection";
import { SectionBlock } from "@/components/checklist/layout/SectionBlock";
import { SectionNav } from "@/components/checklist/layout/SectionNav";
import { SummaryCard } from "@/components/checklist/layout/SummaryCard";
import type { ReactNode } from "react";

/**
 * The shared checklist page for games without a custom skin — docs/themes.md
 * ("Layouts"). Everything is themed by the game's tokens (<ThemeStyle>), and
 * uses the same progress engine and ChecklistProvider as the SMW skin.
 * `top` goes above the summary (the read-only "Viewing …" bar).
 */
export function ChecklistPage({ top }: { top?: ReactNode }) {
  const { game } = useChecklist();
  return (
    <ChecklistUiProvider gameSlug={game.slug}>
      <div className="flex-1 bg-(--bg) font-(family-name:--font-body) text-(--text)">
        {/* The nav is a direct child of <main>, so it stays stuck for the whole page. */}
        <main className="mx-auto flex max-w-[1040px] flex-col gap-3 px-4 pt-8 pb-20 sm:pt-12">
          {top}
          <SummaryCard />
          <SectionNav />
          <div className="mt-4 flex flex-col gap-10">
            {game.sections.map((section) => (
              <SectionBlock key={section.id} section={section} />
            ))}
            <GoalsSection />
          </div>
        </main>
      </div>
    </ChecklistUiProvider>
  );
}
