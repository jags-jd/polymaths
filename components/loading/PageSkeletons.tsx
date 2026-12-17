import { FramedPanel, InnerBox } from "@/components/checklist/skins/smw-save-file/parts";
import { PANEL } from "@/components/profile/Panel";
import { ChecklistEntries } from "./ChecklistEntries";
import { isSpoiler } from "@/lib/games/visibility";
import type { Game } from "@/lib/games/schema";
import { cn } from "@/lib/utils";

import { Bone, BoneLines, Loading } from "./Skeleton";

/**
 * Each page's loading skeleton (see ./Skeleton.tsx), drawn in the shape of
 * what's coming so nothing jumps when it arrives. They sit inside each page's
 * own wrapper, so they take its theme. Game pages also show the game's title,
 * which is known before anything loads.
 */

/** Home: the Spotlight, then the box-art shelf (app/(public)/page.tsx). */
export function HomeSkeleton() {
  return (
    <Loading label="Loading your games" className="flex flex-col gap-10">
      <div aria-hidden="true" className="grid items-center gap-6 rounded-3xl bg-current/5 p-5 sm:grid-cols-[200px_1fr] sm:gap-8 sm:p-8">
        <Bone className="aspect-3/4 w-28 rounded-2xl sm:w-[200px]" />
        <div className="flex flex-col gap-3">
          <Bone className="h-9 w-3/4 max-w-sm" />
          <Bone className="h-4 w-40" />
          <div className="mt-3 flex items-center gap-5">
            <Bone className="size-[84px] shrink-0 rounded-full" />
            <BoneLines lines={2} className="w-48" />
          </div>
          <Bone className="mt-3 h-10 w-32 rounded-full" />
        </div>
      </div>
      <div className="flex flex-col gap-4">
        <Bone className="h-6 w-24" />
        <ShelfSkeleton />
      </div>
    </Loading>
  );
}

/** Five box-art tiles, as ShelfGrid lays them out. */
function ShelfSkeleton() {
  return (
    <div aria-hidden="true" className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-5">
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} className="flex flex-col gap-2.5">
          <Bone className="aspect-3/4 w-full rounded-xl" />
          <Bone className="h-3.5 w-4/5" />
          <Bone className="h-3 w-1/2" />
        </div>
      ))}
    </div>
  );
}

/** Only send public labels to the preview, never guessed scores or spoiler names. */
export function GameSkeleton({ game }: { game: Game }) {
  const sections = game.sections.map((section) => ({
    title: section.title,
    names: [...section.entries, ...(section.extras ?? []).flatMap((group) => group.entries)]
      .filter((entry) => !entry.retired)
      .map((entry) => isSpoiler(section, entry) ? null : entry.name),
  }));
  const entries = <ChecklistEntries sections={sections} saveFile={Boolean(game.skin)} />;
  return game.skin ? <SaveFileSkeleton title={game.title}>{entries}</SaveFileSkeleton> : <ChecklistSkeleton title={game.title}>{entries}</ChecklistSkeleton>;
}

/**
 * The shared layout (ChecklistPage): summary card, section nav, then sections
 * of tiles. Without a title (the game isn't known yet) the title is a block too.
 */
export function ChecklistSkeleton({ title, children }: { title?: string; children?: React.ReactNode }) {
  return (
    <div className="flex-1 bg-(--bg) font-(family-name:--font-body) text-(--text)">
      <Loading label={title ? `Loading the ${title} checklist` : "Loading checklist"} className="mx-auto flex max-w-[1040px] flex-col gap-3 px-4 pt-8 pb-20 sm:pt-12">
        <div className="flex flex-col gap-6 rounded-(--radius-card) border-2 border-(--border) bg-(--surface) p-5 shadow-(--shadow-card) sm:flex-row sm:items-start sm:gap-10 sm:p-8">
          {/* The progress ring, empty. */}
          <div aria-hidden="true" className="size-37 shrink-0 rounded-full border-14 border-current/10 motion-safe:animate-pulse" />
          <div className="flex min-w-0 flex-1 flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Bone className="h-3 w-28" />
              {title ? (
                <p aria-hidden="true" className="m-0 font-(family-name:--font-display) text-4xl leading-tight font-black [text-transform:var(--display-case)] sm:text-5xl">
                  {title}
                </p>
              ) : (
                <Bone className="h-10 w-3/4 sm:h-12" />
              )}
              {title ? <p className="m-0 text-lg">Loading progress&hellip;</p> : <Bone className="mt-1 h-4 w-56" />}
            </div>
            <div aria-hidden="true" className="grid grid-cols-2 gap-2.5 sm:grid-cols-[repeat(auto-fill,minmax(150px,1fr))]">
              {Array.from({ length: 4 }, (_, i) => (
                <Bone key={i} className="h-16 rounded-[calc(var(--radius-card)*0.5)]" />
              ))}
            </div>
            <Bone className="h-11 rounded-(--radius-control)" />
          </div>
        </div>

        {/* The section nav: the % pill, then a few section links. */}
        <div aria-hidden="true" className="flex h-15 items-center gap-2 overflow-hidden">
          <Bone className="h-11 w-16 shrink-0 rounded-(--radius-control)" />
          {[28, 36, 24, 32, 28].map((w, i) => (
            <Bone key={i} className="h-11 shrink-0 rounded-(--radius-control)" style={{ width: `${w * 4}px` }} />
          ))}
        </div>

        <div className="mt-4 flex flex-col gap-10">
          {children ?? [6, 3].map((tiles, s) => (
            <div key={s} aria-hidden="true" className="flex flex-col gap-4">
              <div className="flex items-center gap-3 border-b-2 border-(--border) pb-3">
                <Bone className="h-7 w-48" />
                <Bone className="ml-auto h-4 w-14" />
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: tiles }, (_, i) => (
                  <Bone key={i} className="h-16 rounded-(--radius-card)" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </Loading>
    </div>
  );
}

/** Super Mario World's save file (SaveFile): the title panel, then world panels with rows. */
function SaveFileSkeleton({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex-1 bg-(--smw-page) bg-[radial-gradient(circle_at_10px_10px,var(--smw-dots)_2px,transparent_3px)] bg-size-[28px_28px] pb-16 font-(family-name:--font-body) text-xs leading-[1.6] text-(--smw-ink)">
      <Loading label={`Loading the ${title} checklist`} className="mx-auto max-w-[1040px] px-4">
        <div className="flex flex-col gap-4 pt-6 pb-5">
          <FramedPanel>
            <div className="px-3.5 py-2.5 sm:px-5 sm:py-3">
              <p aria-hidden="true" className="m-0 font-(family-name:--font-pixel) text-[clamp(18px,3.8vw,32px)] leading-[1.3] uppercase [text-shadow:2px_2px_0_#FFFFFF]">
                {title}
              </p>
            </div>
            <InnerBox className="flex flex-wrap items-center gap-x-7 gap-y-4 px-3.5 py-3.5 sm:px-5 sm:py-4">
              <div className="flex min-w-0 flex-[1_1_260px] flex-col gap-2.5">
                <span>Loading progress&hellip;</span>
                <Bone className="h-3.5 rounded-sm" />
                <Bone className="h-4 w-3/5" />
              </div>
              <BoneLines lines={4} className="min-w-0 flex-[1_1_300px] gap-3" />
              <Bone className="h-11 basis-full rounded-lg" />
            </InnerBox>
          </FramedPanel>
          {/* The world tabs. */}
          <div aria-hidden="true" className="flex gap-2 overflow-hidden">
            {Array.from({ length: 6 }, (_, i) => (
              <Bone key={i} className="h-10 w-28 shrink-0 rounded-lg" />
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-6">
          {children}
        </div>
      </Loading>
    </div>
  );
}

/** A profile (ProfileBody): the header with its band, avatar and totals, then showcase, games and about. */
export function ProfileSkeleton() {
  return (
    <Loading label="Loading profile" className="mx-auto flex w-full max-w-[1040px] flex-col gap-4 px-4 pt-4 pb-12 sm:gap-5 sm:pt-5">
      <div aria-hidden="true" className={PANEL}>
        <div className="h-21 bg-current/10 sm:h-28" />
        <div className="px-4 pb-4 sm:grid sm:grid-cols-[auto_1fr] sm:items-end sm:gap-x-5 sm:px-5 sm:pb-5">
          <div className="-mt-10.5 size-21 rounded-full border-4 border-(--surface) bg-(--surface) sm:-mt-13 sm:size-26">
            <Bone className="size-full rounded-full" />
          </div>
          <div className="flex flex-col gap-2 pt-3">
            <Bone className="h-8 w-56 max-w-full" />
            <Bone className="h-4 w-28" />
          </div>
          <div className="col-span-full mt-4 flex flex-wrap gap-2">
            {Array.from({ length: 3 }, (_, i) => (
              <Bone key={i} className="h-16 flex-[1_1_30%] rounded-[calc(var(--radius-card)*0.6)] sm:flex-[1_1_140px]" />
            ))}
          </div>
        </div>
      </div>
      <PanelSkeleton>
        <Bone className="h-44 rounded-(--radius-card)" />
      </PanelSkeleton>
      <PanelSkeleton>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3.5">
          {Array.from({ length: 4 }, (_, i) => (
            <Bone key={i} className="h-32 rounded-(--radius-card)" />
          ))}
        </div>
      </PanelSkeleton>
      <PanelSkeleton>
        <BoneLines lines={2} className="max-w-[64ch]" />
      </PanelSkeleton>
    </Loading>
  );
}

/** Settings (/settings/profile): the title, then the Profile, Photo, Look and Showcase panels. */
export function SettingsSkeleton() {
  return (
    <Loading label="Loading settings" className="mx-auto flex w-full max-w-[640px] flex-col gap-4 px-4 pt-6 pb-12 sm:gap-5 sm:pt-8">
      <div aria-hidden="true" className="flex items-baseline justify-between gap-4">
        <Bone className="h-8 w-36" />
        <Bone className="h-4 w-28" />
      </div>
      <PanelSkeleton>
        <div className="flex flex-col gap-5">
          {[false, false, true].map((tall, i) => (
            <FieldSkeleton key={i} tall={tall} />
          ))}
        </div>
      </PanelSkeleton>
      <PanelSkeleton>
        <div className="flex items-center gap-4">
          <Bone className="size-14 shrink-0 rounded-full" />
          <BoneLines lines={2} className="flex-1" />
        </div>
      </PanelSkeleton>
      <PanelSkeleton>
        <div className="grid grid-cols-3 gap-2.5">
          {Array.from({ length: 6 }, (_, i) => (
            <Bone key={i} className="h-20 rounded-(--radius-card)" />
          ))}
        </div>
      </PanelSkeleton>
    </Loading>
  );
}

/** Onboarding: the display name and IGN fields and the button (OnboardingForm). */
export function OnboardingSkeleton() {
  return (
    <Loading label="Loading" className="flex flex-col gap-5">
      <FieldSkeleton />
      <FieldSkeleton />
      <Bone className="h-11 rounded-lg" />
    </Loading>
  );
}

/** A profile Panel's frame: a title, then whatever goes in it. */
function PanelSkeleton({ children }: { children: React.ReactNode }) {
  return (
    <div aria-hidden="true" className={PANEL}>
      <div className="px-4 pt-3.5 sm:px-5 sm:pt-4">
        <Bone className="h-6 w-32" />
      </div>
      <div className="px-4 pt-3 pb-4 sm:px-5 sm:pt-4 sm:pb-5">{children}</div>
    </div>
  );
}

/** A label, its input and a hint. */
function FieldSkeleton({ tall = false }: { tall?: boolean }) {
  return (
    <div aria-hidden="true" className="flex flex-col gap-2">
      <Bone className="h-3.5 w-28" />
      <Bone className={cn("rounded-lg", tall ? "h-24" : "h-10")} />
      <Bone className="h-3 w-3/5" />
    </div>
  );
}
