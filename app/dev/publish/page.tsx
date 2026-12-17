import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { DevToolHeader } from "@/components/dev/DevToolHeader";
import { PublishTool } from "@/components/dev/PublishTool";

export const metadata: Metadata = { title: "Push to live · Polymaths", robots: { index: false } };

/**
 * Push to live (Jan, 2026-12-17): one button commits everything the dev tools
 * (or anything else) changed, pushes it, opens a pull request and merges it
 * into main, which Vercel deploys. Rules in lib/dev/publish.ts. Development
 * only: under `pnpm build` / production this page is a 404.
 */
export default function PublishPage() {
  if (process.env.NODE_ENV !== "development") notFound();

  return (
    <main className="mx-auto flex w-full max-w-[880px] flex-1 flex-col gap-6 px-4 py-10">
      <DevToolHeader title="Push to live">
        Commit everything that&apos;s changed, push it to GitHub and merge it into <code className="text-sm">main</code>; Vercel then deploys it to the live site. The usual checks (lint, typecheck, unit tests, <code className="text-sm">data:validate</code>) run first, and nothing goes out if one fails. Database migrations are never pushed for you.
      </DevToolHeader>
      <PublishTool />
    </main>
  );
}
