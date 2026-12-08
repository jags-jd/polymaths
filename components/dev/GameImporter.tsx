"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, useTransition } from "react";

import { checkGameImport, createGameImport, type ImportCheckView, type ImportCreateResult } from "@/app/dev/import/actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/avif"];

/**
 * The editor behind /dev/import. Drop (or choose) a game JSON and an optional
 * cover image; the files are checked straight away with the same rules as
 * `pnpm data:validate`. Problems can be copied as a message for the AI that
 * wrote the JSON. Create writes the files and adds the game to the registry.
 */
export function GameImporter() {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [json, setJson] = useState<{ name: string; text: string } | null>(null);
  const [image, setImageFile] = useState<File | null>(null);
  // A blob URL for the cover preview, made when the file is picked and freed when it's replaced.
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [check, setCheck] = useState<ImportCheckView | null>(null);
  const [created, setCreated] = useState<ImportCreateResult | null>(null);
  const [dragging, setDragging] = useState(false);
  const [copied, setCopied] = useState(false);
  const [checking, startChecking] = useTransition();
  const [creating, startCreating] = useTransition();

  const urlRef = useRef<string | null>(null);
  const setImage = (file: File | null) => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = file ? URL.createObjectURL(file) : null;
    setImageFile(file);
    setImageUrl(urlRef.current);
  };
  useEffect(() => () => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
  }, []);

  const formFor = (nextJson: typeof json, nextImage: File | null) => {
    const form = new FormData();
    form.set("json", nextJson?.text ?? "");
    if (nextImage) form.set("image", nextImage);
    return form;
  };

  const runCheck = (nextJson: typeof json, nextImage: File | null) => {
    setCreated(null);
    setCopied(false);
    if (!nextJson) return setCheck(null);
    startChecking(async () => setCheck(await checkGameImport(formFor(nextJson, nextImage))));
  };

  const takeFiles = async (files: FileList | File[]) => {
    let nextJson = json;
    let nextImage = image;
    const skipped: string[] = [];
    for (const file of Array.from(files)) {
      if (file.name.toLowerCase().endsWith(".json") || file.type === "application/json") nextJson = { name: file.name, text: await file.text() };
      else if (IMAGE_TYPES.includes(file.type)) nextImage = file;
      else skipped.push(file.name);
    }
    setNotice(skipped.length ? `Skipped ${skipped.join(", ")}: drop a .json file and a PNG, JPEG, WebP or AVIF image.` : null);
    setJson(nextJson);
    setImage(nextImage);
    runCheck(nextJson, nextImage);
  };

  const removeImage = () => {
    setImage(null);
    runCheck(json, null);
  };

  const create = () =>
    startCreating(async () => {
      const result = await createGameImport(formFor(json, image));
      setCreated(result);
      if (!result.ok) setCheck({ ok: false, problems: result.problems, warnings: [] });
    });

  const copyProblems = async (problems: string[]) => {
    const message = [
      "The Polymaths import tool rejected the game JSON. Fix these problems and return the whole JSON again, in the same format:",
      "",
      ...problems.map((p) => `- ${p}`),
    ].join("\n");
    await navigator.clipboard.writeText(message);
    setCopied(true);
  };

  if (created?.ok) {
    return (
      <section aria-labelledby="import-done" className="flex flex-col gap-4 rounded-2xl border border-border p-6">
        <h2 id="import-done" className="text-xl font-semibold">
          Game added
        </h2>
        <ul className="flex flex-col gap-1 font-mono text-sm">
          {created.files.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
        <p className="text-sm text-muted-foreground">
          Next: open the page and check it, frame the cover, then run <code>pnpm data:validate</code> and open a PR. If the page 404s, restart <code>pnpm dev</code>.
        </p>
        <div className="flex flex-wrap gap-2">
          <Link href={`/games/${created.slug}`} className={buttonVariants()}>
            Open the checklist
          </Link>
          <Link href="/dev/covers" className={buttonVariants({ variant: "outline" })}>
            Frame the cover
          </Link>
          <Button
            variant="ghost"
            onClick={() => {
              setCreated(null);
              setJson(null);
              setImage(null);
              setCheck(null);
            }}
          >
            Add another game
          </Button>
        </div>
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void takeFiles(e.dataTransfer.files);
        }}
        className={cn(
          "flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-border px-6 py-10 text-center transition-colors",
          dragging && "border-foreground bg-muted",
        )}
      >
        <p className="font-semibold">Drop the game&apos;s .json here, and its cover image if you have one</p>
        <p className="text-sm text-muted-foreground">You can drop both at once, or one after the other.</p>
        <label htmlFor={inputId} className="sr-only">
          Choose files
        </label>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          multiple
          accept=".json,application/json,image/png,image/jpeg,image/webp,image/avif"
          className="sr-only"
          onChange={(e) => {
            if (e.target.files) void takeFiles(e.target.files);
            e.target.value = "";
          }}
        />
        <Button variant="outline" onClick={() => inputRef.current?.click()}>
          Choose files
        </Button>
      </div>

      {notice && <p className="text-sm text-muted-foreground">{notice}</p>}

      {(json || image) && (
        <div className="flex flex-wrap items-center gap-4 text-sm">
          {json && (
            <span>
              <span className="text-muted-foreground">JSON:</span> <span className="font-mono">{json.name}</span>
            </span>
          )}
          {image && (
            <span className="flex items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element -- a local preview (blob URL) */}
              {imageUrl && <img src={imageUrl} alt="" className="h-12 w-9 rounded object-cover" />}
              <span className="text-muted-foreground">Cover:</span> <span className="font-mono">{image.name}</span>
              <Button variant="ghost" size="sm" onClick={removeImage}>
                Remove
              </Button>
            </span>
          )}
        </div>
      )}

      <div aria-live="polite" className="flex flex-col gap-6">
        {checking && <p className="text-sm text-muted-foreground">Checking…</p>}

        {!checking && check && !check.ok && (
          <section aria-labelledby="import-problems" className="flex flex-col gap-3 rounded-2xl border border-destructive/40 bg-destructive/5 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="import-problems" className="font-semibold text-destructive">
                {check.problems.length} problem{check.problems.length === 1 ? "" : "s"}: nothing can be created yet
              </h2>
              <Button variant="outline" size="sm" onClick={() => void copyProblems(check.problems)}>
                {copied ? "Copied" : "Copy for the AI"}
              </Button>
            </div>
            <ul className="flex max-h-[420px] flex-col gap-1 overflow-y-auto font-mono text-sm">
              {check.problems.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          </section>
        )}

        {!checking && check && check.warnings.length > 0 && (
          <section aria-labelledby="import-warnings" className="flex flex-col gap-2 rounded-2xl border border-border p-5">
            <h2 id="import-warnings" className="font-semibold">
              Worth a look (won&apos;t stop the import)
            </h2>
            <ul className="flex list-disc flex-col gap-1 pl-5 text-sm">
              {check.warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </section>
        )}

        {!checking && check?.ok && <Summary check={check} creating={creating} onCreate={create} />}
      </div>
    </div>
  );
}

function Summary({ check, creating, onCreate }: { check: Extract<ImportCheckView, { ok: true }>; creating: boolean; onCreate: () => void }) {
  const s = check.summary;
  const tiers = Object.entries(s.achievements).filter(([, n]) => n > 0);
  return (
    <section aria-labelledby="import-summary" className="flex flex-col gap-5 rounded-2xl border border-border p-6">
      <div className="flex flex-col gap-1">
        <h2 id="import-summary" className="text-xl font-semibold">
          {s.title}
        </h2>
        <p className="text-sm text-muted-foreground">
          {s.publisher} · {s.platforms.join(", ")} · theme <code>{s.theme}</code>
          {s.accent && (
            <>
              {" "}
              · accent <span className="inline-block size-3 rounded-sm align-middle" style={{ background: s.accent }} /> <code>{s.accent}</code>
            </>
          )}
        </p>
        <p className="text-sm text-muted-foreground">
          <code>/games/{s.slug}</code> · IDs start with <code>{s.idPrefix}</code>
        </p>
      </div>

      <table className="w-full text-sm">
        <caption className="sr-only">Sections</caption>
        <thead className="text-left text-muted-foreground">
          <tr>
            <th className="py-1 font-medium">Section</th>
            <th className="py-1 font-medium">Layout</th>
            <th className="py-1 text-right font-medium">Entries</th>
            <th className="py-1 text-right font-medium">Units</th>
            <th className="py-1 text-right font-medium">Spoilers</th>
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {s.sections.map((sec) => (
            <tr key={sec.id} className="border-t border-border">
              <td className="py-1.5">
                {sec.title}
                {sec.label && <span className="text-muted-foreground"> · {sec.label}</span>}
              </td>
              <td className="py-1.5 font-mono">{sec.layout}</td>
              <td className="py-1.5 text-right">{sec.entries}</td>
              <td className="py-1.5 text-right">{sec.units}</td>
              <td className="py-1.5 text-right">{sec.spoiler ? "all" : sec.spoilers || "–"}</td>
            </tr>
          ))}
          <tr className="border-t border-border font-semibold">
            <td className="py-1.5" colSpan={3}>
              Total
            </td>
            <td className="py-1.5 text-right">{s.totalUnits}</td>
            <td />
          </tr>
        </tbody>
      </table>

      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm">
        <dt className="text-muted-foreground">Goals</dt>
        <dd>{s.goals}</dd>
        <dt className="text-muted-foreground">Stats</dt>
        <dd>{s.stats.join(", ") || "none"}</dd>
        <dt className="text-muted-foreground">Achievements</dt>
        <dd>{tiers.length ? tiers.map(([t, n]) => `${n} ${t}`).join(", ") : "none"}</dd>
        <dt className="text-muted-foreground">Research</dt>
        <dd>
          {s.sources} source{s.sources === 1 ? "" : "s"}, {s.singleSource} single-source item{s.singleSource === 1 ? "" : "s"}, {s.openQuestions} open question
          {s.openQuestions === 1 ? "" : "s"}
        </dd>
      </dl>

      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold">Create writes</h3>
        <ul className="flex flex-col gap-0.5 font-mono text-sm text-muted-foreground">
          {check.files.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </div>

      <div>
        <Button onClick={onCreate} disabled={creating}>
          {creating ? "Creating…" : `Create ${s.title}`}
        </Button>
      </div>
    </section>
  );
}
