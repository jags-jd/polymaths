import type { CSSProperties, ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Loading skeletons (Jan, 2026-12-08: "style A", grey blocks in the shape of
 * the page, not a spinner). Each page's <Suspense> fallback draws its own
 * shape from these pieces, inside the page's own wrapper, so the blocks take
 * the page's colours: a bone is the current text colour at low strength, which
 * reads on every theme, light or dark, with no new tokens.
 *
 * The blocks are decorative (aria-hidden); `Loading` announces "Loading …" once
 * to screen readers and marks the region busy. The pulse only runs when the
 * player hasn't asked for reduced motion.
 */

/** One grey block. Size and shape come from `className` (or `style`). */
export function Bone({ className, style }: { className?: string; style?: CSSProperties }) {
  return <div aria-hidden="true" style={style} className={cn("rounded-md bg-current/10 motion-safe:animate-pulse", className)} />;
}

/** A few lines of text: the last one shorter, as real paragraphs end. */
export function BoneLines({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div aria-hidden="true" className={cn("flex flex-col gap-2", className)}>
      {Array.from({ length: lines }, (_, i) => (
        <Bone key={i} className={cn("h-3", i === lines - 1 && lines > 1 ? "w-3/5" : "w-full")} />
      ))}
    </div>
  );
}

/** The busy region around a skeleton: one "Loading …" for screen readers, the shapes for everyone else. */
export function Loading({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <div role="status" aria-busy="true" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}
