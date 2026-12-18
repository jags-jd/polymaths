import { connection } from "next/server";

import { serverAgeReport } from "@/lib/dev/server-age";

/**
 * GET /dev/server-age: the dev server's age as JSON, for AI agents (Jan,
 * 2026-12-18). `curl -s localhost:<port>/dev/server-age`; when `stale` is true,
 * follow `restart.steps`. The /dev page shows the same warning to people.
 * Development only: a 404 under `pnpm build` / production.
 */
export async function GET(request: Request) {
  if (process.env.NODE_ENV !== "development") return new Response("Not found", { status: 404 });
  await connection();
  const port = new URL(request.url).port || "3000";
  return Response.json(serverAgeReport({ uptimeSeconds: process.uptime(), pid: process.pid, parentPid: process.ppid, port, now: new Date() }));
}
