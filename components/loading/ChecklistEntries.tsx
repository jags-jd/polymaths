"use client";

import { FramedPanel, InnerBox } from "@/components/checklist/skins/smw-save-file/parts";

// Prefetch compact lists of labels instead of markup for hundreds of rows.
type PreviewSection = { title: string; names: (string | null)[] };

export function ChecklistEntries({ sections, saveFile }: { sections: PreviewSection[]; saveFile: boolean }) {
  return sections.map(({ title, names }, index) => {
    const items = names.map((name, i) => (
      <li key={i} className={saveFile
        ? "flex h-10 items-center px-3 font-bold sm:h-12"
        : "flex min-h-16 items-center rounded-(--radius-card) border-2 border-(--border) bg-(--surface) px-4 py-2 font-bold"}>
        {name ?? "Hidden spoiler"}
      </li>
    ));
    return saveFile ? (
      <FramedPanel key={index}>
        <h2 className="px-3.5 py-2.5 font-(family-name:--font-pixel) sm:px-5">{title}</h2>
        <InnerBox><ul className="m-0 list-none p-1.5">{items}</ul></InnerBox>
      </FramedPanel>
    ) : (
      <section key={index} className="flex flex-col gap-4">
        <h2 className="border-b-2 border-(--border) pb-3 font-(family-name:--font-display) text-2xl font-black [text-transform:var(--display-case)]">{title}</h2>
        <ul className="m-0 grid list-none gap-2.5 p-0 sm:grid-cols-2 lg:grid-cols-3">{items}</ul>
      </section>
    );
  });
}
