import { ArrowRight, FilePlus2, GalleryVertical, Image as ImageIcon, PanelTop, Rocket, TriangleAlert, type LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { buttonVariants } from "@/components/ui/button";

import { serverAgeWarning } from "@/lib/dev/server-age";
import { canHaveCard } from "@/lib/games/cards";
import { getCard, getCover, getHero, hasPage, listGames } from "@/lib/games/load";

export const metadata: Metadata = { title: "Dev tools · Polymaths", robots: { index: false } };

type Tool = { href: string; title: string; description: string; status: string; icon: LucideIcon };

/**
 * Every dev tool in one place (Jan, 2026-12-17), each with what's left to do in
 * it. A new tool under app/dev/ gets a line here. "Push to live" (app/dev/publish)
 * sits in the header: it isn't a content tool. Development only: under
 * `pnpm build` / production this page is a 404, like the tools.
 */
export default function DevToolsPage() {
  if (process.env.NODE_ENV !== "development") notFound();

  const games = listGames().filter(hasPage);
  const golds = games.flatMap((game) => (game.achievements ?? []).filter(canHaveCard).map((a) => ({ game, id: a.id })));
  // The hero tool only lists games with a platinum achievement.
  const heroGames = games.filter((g) => g.achievements?.some((a) => a.tier === "platinum"));

  const tools: Tool[] = [
    {
      href: "/dev/import",
      title: "Add a game",
      description: "Check a game's JSON and write its files into the repo.",
      status: `${games.length} ${games.length === 1 ? "game" : "games"} so far`,
      icon: FilePlus2,
    },
    {
      href: "/dev/covers",
      title: "Covers",
      description: "Add or replace box art and frame it for the home page.",
      status: left(games.filter((g) => !getCover(g)).length, "game", "without a cover", "Every game has a cover"),
      icon: ImageIcon,
    },
    {
      href: "/dev/heroes",
      title: "Hero images",
      description: "The wide picture behind a featured platinum achievement.",
      status: left(heroGames.filter((g) => !getHero(g)).length, "game", "without a hero image", "Every game has a hero image"),
      icon: PanelTop,
    },
    {
      href: "/dev/cards",
      title: "Gold cards",
      description: "Give a gold achievement its own card on profiles.",
      status: left(golds.filter((g) => !getCard(g.game, g.id)).length, "gold achievement", "without a card", "Every gold achievement has a card"),
      icon: GalleryVertical,
    },
  ];

  return (
    <main className="mx-auto flex w-full max-w-[880px] flex-1 flex-col gap-6 px-4 py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="font-heading text-3xl font-bold tracking-tight">Dev tools</h1>
          <p className="text-muted-foreground">
            Tools for adding games and their art. They write files into the repo, so they only work under <code className="text-sm">pnpm dev</code>.
          </p>
        </div>
        {/* Commit, push and merge everything into main (app/dev/publish). */}
        <Link href="/dev/publish" className={buttonVariants({ size: "lg", className: "shrink-0 self-start sm:self-auto" })}>
          <Rocket aria-hidden="true" className="size-4" />
          Push to live
        </Link>
      </div>
      <Suspense fallback={null}>
        <ServerAgeWarning />
      </Suspense>
      <ul className="divide-y rounded-2xl border">
        {tools.map(({ href, title, description, status, icon: Icon }) => (
          <li key={href} className="first:*:rounded-t-2xl last:*:rounded-b-2xl">
            <Link href={href} className="group flex items-center gap-4 px-5 py-4 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50">
              <Icon aria-hidden="true" className="size-5 shrink-0" />
              <span className="flex min-w-0 flex-1 flex-col gap-x-6 sm:flex-row sm:items-center sm:justify-between">
                <span className="flex flex-col">
                  <span className="font-semibold">{title}</span>
                  <span className="text-sm text-muted-foreground">{description}</span>
                </span>
                <span className="text-sm tabular-nums max-sm:mt-1 sm:shrink-0">{status}</span>
              </span>
              <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground group-hover:text-foreground" />
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}

/**
 * Asks for a restart once this dev server has run for 6 hours or more
 * (lib/dev/server-age.ts): a long-running `next dev` slows every page down.
 * For AI agents: the `data-*` attributes carry the facts, and GET
 * /dev/server-age returns them as JSON with the restart steps.
 * Reads the server's uptime, so it renders per request, inside Suspense.
 */
async function ServerAgeWarning() {
  await connection();
  const uptime = process.uptime();
  const age = serverAgeWarning(uptime);
  if (!age) return null;
  return (
    <div
      id="dev-server-age"
      role="note"
      data-stale="true"
      data-uptime-seconds={Math.floor(uptime)}
      data-parent-pid={process.ppid}
      data-restart-command="pnpm dev:fresh"
      data-details="/dev/server-age"
      className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 text-amber-950"
    >
      <TriangleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
      <p>
        This dev server has been running for <strong className="font-semibold">{age}</strong>, which slows the tools down. Stop it and start it again with{" "}
        <code className="text-sm">pnpm dev:fresh</code>. Details for scripts and agents:{" "}
        <a href="/dev/server-age" className="underline underline-offset-2">
          /dev/server-age
        </a>
        .
      </p>
    </div>
  );
}

function left(count: number, noun: string, rest: string, done: string): string {
  return count === 0 ? done : `${count} ${noun}${count === 1 ? "" : "s"} ${rest}`;
}
