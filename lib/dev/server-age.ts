/**
 * The dev server's age warning (Jan, 2026-12-18): a `next dev` left running for
 * days slowed every page to 10+ seconds, so once the server has run this long
 * /dev asks for a restart (`pnpm dev:fresh`), and GET /dev/server-age says the
 * same as JSON for AI agents, who use the dev tools most.
 */
export const SERVER_AGE_WARN_HOURS = 6;

/** How long the server has been running, in words, or null while it's still fresh. */
export function serverAgeWarning(uptimeSeconds: number): string | null {
  const hours = Math.floor(uptimeSeconds / 3600);
  if (hours < SERVER_AGE_WARN_HOURS) return null;
  if (hours < 48) return `${hours} hours`;
  return `${Math.floor(hours / 24)} days`;
}

export type ServerAgeReport = {
  stale: boolean;
  uptimeSeconds: number;
  uptimeHours: number;
  startedAt: string;
  warnAfterHours: number;
  /** `pid` serves requests; `parentPid` is the `next dev` process that started it. */
  pid: number;
  parentPid: number;
  port: string;
  restart: { command: string; steps: string[] };
};

/** The JSON GET /dev/server-age returns: everything an agent needs to restart the server. */
export function serverAgeReport(input: { uptimeSeconds: number; pid: number; parentPid: number; port: string; now: Date }): ServerAgeReport {
  const { uptimeSeconds, pid, parentPid, port, now } = input;
  const command = `pnpm dev:fresh --port ${port}`;
  return {
    stale: serverAgeWarning(uptimeSeconds) !== null,
    uptimeSeconds: Math.floor(uptimeSeconds),
    uptimeHours: Math.round((uptimeSeconds / 3600) * 10) / 10,
    startedAt: new Date(now.getTime() - uptimeSeconds * 1000).toISOString(),
    warnAfterHours: SERVER_AGE_WARN_HOURS,
    pid,
    parentPid,
    port,
    restart: {
      command,
      steps: [
        `Stop the dev server and its children: taskkill /PID ${parentPid} /T /F (Windows) or kill ${parentPid} (macOS/Linux).`,
        `Start it again from the project folder: ${command} (it deletes .next/dev first).`,
        "Ask Jan first if you didn't start this server yourself.",
      ],
    },
  };
}
