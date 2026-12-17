"use client";

import { Check, ExternalLink, LoaderCircle, RefreshCw, Rocket, X } from "lucide-react";
import { useCallback, useEffect, useState, useTransition } from "react";

import { getPublishStatus, publish, type PublishResult, type PublishStatus } from "@/app/dev/publish/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { defaultMessage, isMigration, planPublish } from "@/lib/dev/publish";
import { cn } from "@/lib/utils";

/**
 * The Push to live tool (/dev/publish): shows what's waiting, then one button
 * commits it, pushes it, opens the pull request and merges it into main.
 */
export function PublishTool() {
  const [status, setStatus] = useState<PublishStatus | null>(null);
  const [result, setResult] = useState<PublishResult | null>(null);
  const [message, setMessage] = useState("");
  const [previewFirst, setPreviewFirst] = useState(false);
  const [migrationsPushed, setMigrationsPushed] = useState(false);
  const [loading, startLoading] = useTransition();
  const [pushing, startPushing] = useTransition();

  const refresh = useCallback(() => {
    startLoading(async () => {
      const next = await getPublishStatus();
      setStatus(next);
      if (next.ok) setMessage((m) => m || defaultMessage(next.state.changes.map((f) => f.path)));
    });
  }, []);

  useEffect(refresh, [refresh]);

  const push = () => {
    setResult(null);
    startPushing(async () => {
      const outcome = await publish({ message, previewFirst, migrationsPushed });
      setResult(outcome);
      if (outcome.ok) setMessage("");
      const next = await getPublishStatus();
      setStatus(next);
    });
  };

  if (!status) {
    return (
      <p className="flex items-center gap-2 text-muted-foreground">
        <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> Checking what&apos;s changed…
      </p>
    );
  }
  if (!status.ok) {
    return (
      <div role="alert" className="flex flex-col gap-3 rounded-2xl border border-destructive/40 p-5 text-sm text-destructive">
        {status.problems.map((p) => <p key={p}>{p}</p>)}
        <Button variant="outline" onClick={refresh} disabled={loading} className="self-start">Try again</Button>
      </div>
    );
  }

  const { state, behind } = status;
  const plan = planPublish(state, { previewFirst, migrationsPushed });
  const hasMigrations = [...state.changes.map((f) => f.path), ...state.committedFiles].some(isMigration);
  const needsMessage = state.changes.length > 0 && !message.trim();

  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="waiting" className="flex flex-col gap-3 rounded-2xl border p-5">
        <div className="flex items-center justify-between gap-4">
          <h2 id="waiting" className="font-semibold">What&apos;s waiting</h2>
          <Button variant="ghost" size="sm" onClick={refresh} disabled={loading || pushing}>
            <RefreshCw aria-hidden="true" className={cn("size-4", loading && "animate-spin")} /> Refresh
          </Button>
        </div>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm">
          <dt className="text-muted-foreground">Branch</dt>
          <dd className="font-mono">{state.branch}</dd>
          <dt className="text-muted-foreground">Not yet on main</dt>
          <dd>
            {state.ahead} {state.ahead === 1 ? "commit" : "commits"}
            {behind > 0 && <span className="text-muted-foreground"> (main has {behind} newer; they&apos;re merged together)</span>}
          </dd>
          {state.pr && (
            <>
              <dt className="text-muted-foreground">Pull request</dt>
              <dd>
                <a href={state.pr.url} target="_blank" rel="noreferrer" className="underline underline-offset-2">#{state.pr.number}</a>{" "}
                <span className="text-muted-foreground">({state.pr.state.toLowerCase()})</span>
              </dd>
            </>
          )}
        </dl>
        {state.changes.length > 0 ? (
          <details open={state.changes.length <= 12}>
            <summary className="cursor-pointer text-sm font-medium">
              {state.changes.length} changed {state.changes.length === 1 ? "file" : "files"} to commit
            </summary>
            <ul className="mt-2 max-h-72 overflow-auto rounded-lg bg-muted p-3 font-mono text-xs leading-relaxed">
              {state.changes.map((f) => (
                <li key={f.path}>
                  <span className="inline-block w-6 text-muted-foreground">{f.status === "??" ? "+" : f.status}</span>
                  {f.path}
                </li>
              ))}
            </ul>
          </details>
        ) : (
          <p className="text-sm text-muted-foreground">No uncommitted changes.</p>
        )}
      </section>

      <section aria-labelledby="push" className="flex flex-col gap-4 rounded-2xl border p-5">
        <h2 id="push" className="font-semibold">Push</h2>
        {state.changes.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="publish-message">What changed</Label>
            <Input id="publish-message" value={message} onChange={(e) => setMessage(e.target.value)} maxLength={120} placeholder="content(elden-ring): new cards" />
          </div>
        )}
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" checked={previewFirst} onChange={(e) => setPreviewFirst(e.target.checked)} className="mt-0.5 size-4 accent-current" />
          <span>
            <span className="font-medium">Preview first</span>
            <span className="block text-muted-foreground">Stop at the pull request: check its preview, then press the button again (or Merge on GitHub).</span>
          </span>
        </label>
        {hasMigrations && (
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" checked={migrationsPushed} onChange={(e) => setMigrationsPushed(e.target.checked)} className="mt-0.5 size-4 accent-current" />
            <span>
              <span className="font-medium">I&apos;ve pushed the database changes</span>
              <span className="block text-muted-foreground">
                This includes a migration. Run <code>pnpm db:push:staging</code> and <code>pnpm db:push:prod</code> in a terminal first, or the live site breaks.
              </span>
            </span>
          </label>
        )}
        {!plan.ok && <p className="text-sm text-muted-foreground">{plan.reason}</p>}
        <Button onClick={push} disabled={!plan.ok || needsMessage || pushing || loading} size="lg" className="self-start">
          {pushing ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : <Rocket aria-hidden="true" className="size-4" />}
          {pushing ? "Pushing… (the checks take a minute)" : previewFirst ? "Push for preview" : "Push to live"}
        </Button>
      </section>

      <div role="status" aria-live="polite">
        {result && (
          <section className={cn("flex flex-col gap-3 rounded-2xl border p-5", !result.ok && "border-destructive/40")}>
            <h2 className="font-semibold">{result.ok ? (result.merged ? "Merged: deploying now" : "Pull request ready") : "Stopped"}</h2>
            <ol className="flex flex-col gap-2 text-sm">
              {result.steps.map((s, i) => (
                <li key={i} className="flex flex-col gap-1">
                  <span className="flex items-start gap-2">
                    {s.ok ? <Check aria-label="Done" className="mt-0.5 size-4 shrink-0" /> : <X aria-label="Failed" className="mt-0.5 size-4 shrink-0 text-destructive" />}
                    {s.label}
                  </span>
                  {!s.ok && s.output && <pre className="ml-6 max-h-80 overflow-auto rounded-lg bg-muted p-3 text-xs whitespace-pre-wrap">{s.output}</pre>}
                </li>
              ))}
            </ol>
            <div className="flex flex-wrap gap-4 text-sm">
              {result.prUrl && (
                <a href={result.prUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 underline underline-offset-2">
                  Pull request <ExternalLink aria-hidden="true" className="size-3.5" />
                </a>
              )}
              {result.merged && (
                <a href={result.liveUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 underline underline-offset-2">
                  Live site (ready in about two minutes) <ExternalLink aria-hidden="true" className="size-3.5" />
                </a>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
