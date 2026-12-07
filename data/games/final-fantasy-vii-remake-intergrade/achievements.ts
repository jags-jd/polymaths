import type { Achievement } from "@/lib/games/schema";

/**
 * Profile achievements — docs/decisions/2026-12-03-profile-achievements.md.
 * Hand-picked, hardest first within each tier, tiers from platinum down.
 * IDs are permanent: never rename or reuse. Reviewed by Jan 2026-12-07; the list
 * and the judgement calls are in docs/games/final-fantasy-vii-remake-intergrade.md.
 */
const achievements = [
  // --- Platinum -----------------------------------------------------------------
  { id: "ff7r-ach-complete", name: "Midgar at 100%", tier: "platinum", why: "Every last thing done", badge: "crown", when: { complete: true } },
  { id: "ff7r-ach-platinum-trophy", name: "Platinum Trophy", tier: "platinum", why: "The game's own platinum", badge: "trophy", when: { done: "ff7r-mastery-platinum" } },

  // --- Gold ---------------------------------------------------------------------
  {
    id: "ff7r-ach-every-boss",
    name: "Every boss",
    tier: "gold",
    why: "All 32, Weiss included",
    badge: "skull",
    when: { count: { match: { entryKind: "boss" } }, atLeast: 32, ladder: "bosses" },
  },
  { id: "ff7r-ach-weiss", name: "Weiss the Immaculate", tier: "gold", why: "The hardest fight in the game", badge: "swords", when: { done: "ff7r-boss-weiss-the-immaculate" } },
  {
    id: "ff7r-ach-every-manuscript",
    name: "Every manuscript",
    tier: "gold",
    why: "All 74, most on Hard",
    badge: "book",
    when: { count: { match: { icon: "manuscript" } }, atLeast: 74, ladder: "manuscripts" },
  },
  { id: "ff7r-ach-pride-and-joy-prototype", name: "Pride and Joy Prototype", tier: "gold", why: "Top Secrets on Hard", badge: "skull", when: { done: "ff7r-boss-pride-and-joy-prototype" } },
  { id: "ff7r-ach-hardened-veteran", name: "Hardened Veteran", tier: "gold", why: "Every chapter on Hard", badge: "shield", when: { done: "ff7r-goal-hardened-veteran" } },
  { id: "ff7r-ach-road-to-revenge", name: "The Road to Revenge", tier: "gold", why: "INTERmission on Hard", badge: "shield", when: { done: "ff7r-goal-road-to-revenge" } },
  { id: "ff7r-ach-pride-and-joy-mk-05", name: "Pride and Joy Mk 0.5", tier: "gold", why: "INTERmission's Top Secrets on Hard", badge: "skull", when: { done: "ff7r-boss-pride-and-joy-mk-05" } },

  // --- Silver -------------------------------------------------------------------
  { id: "ff7r-ach-story", name: "Destiny's Crossroads", tier: "silver", why: "Story finished", badge: "credits", when: { done: "ff7r-ch18-cleared" } },
  { id: "ff7r-ach-intermission", name: "Covert Ops", tier: "silver", why: "Episode INTERmission finished", badge: "credits", when: { done: "ff7r-int2-cleared" } },
  {
    id: "ff7r-ach-manuscripts-40",
    name: "40 manuscripts",
    tier: "silver",
    why: "Deep into Hard mode",
    badge: "book",
    when: { count: { match: { icon: "manuscript" } }, atLeast: 40, ladder: "manuscripts" },
  },
  { id: "ff7r-ach-intelligence-agent", name: "Intelligence Agent", tier: "silver", why: "Every Battle Intel report", badge: "star", when: { done: "ff7r-goal-intelligence-agent" } },
  { id: "ff7r-ach-best-in-the-business", name: "Best in the Business", tier: "silver", why: "Every side quest", badge: "flag", when: { done: "ff7r-goal-best-in-the-business" } },
  { id: "ff7r-ach-dressed-to-the-nines", name: "Dressed to the Nines", tier: "silver", why: "All nine bridal candidates", badge: "suit", when: { done: "ff7r-goal-dressed-to-the-nines" } },
  { id: "ff7r-ach-disc-jockey", name: "Disc Jockey", tier: "silver", why: "Every music disc", badge: "music", when: { done: "ff7r-goal-disc-jockey" } },

  // --- Bronze -------------------------------------------------------------------
  { id: "ff7r-ach-fort-condor", name: "Fort Condor grandmaster", tier: "bronze", why: "Beat Chadley at Fort Condor", badge: "map", when: { done: "ff7r-fort-condor-chadley" } },
  {
    id: "ff7r-ach-bosses-16",
    name: "16 bosses",
    tier: "bronze",
    why: "Half of every boss",
    badge: "skull",
    when: { count: { match: { entryKind: "boss" } }, atLeast: 16, ladder: "bosses" },
  },
] satisfies Achievement[];

export default achievements;
