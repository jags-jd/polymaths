import {
  ArrowBigUpDash,
  Backpack,
  BookOpen,
  Box,
  Brain,
  Castle,
  BookHeart,
  Check,
  Clapperboard,
  ClipboardList,
  Coins,
  Crown,
  CupSoda,
  Dog,
  Disc3,
  Droplet,
  FileText,
  Fish,
  Flag,
  Flame,
  Gamepad2,
  Gauge,
  Ghost,
  Map as MapIcon,
  Medal,
  Newspaper,
  Scissors,
  ScrollText,
  Shield,
  Shirt,
  Skull,
  Sparkles,
  Sprout,
  Star,
  Sword,
  Swords,
  Tent,
  Timer,
  TreeDeciduous,
  Trophy,
  type LucideIcon,
} from "lucide-react";

import { FlowerIcon, HeartIcon, RedCoinIcon } from "@/components/icons/yoshis-crafted-world/icons";
import { cn } from "@/lib/utils";

/**
 * Icon for a trackable's `icon` key on the shared layouts. Collectibles that
 * appear as rows of pips or meter steps get their own art; chip icons use
 * lucide (already a dependency via shadcn). Unknown keys fall back to a tick,
 * so new data never renders a broken icon.
 */

const ART = { flower: FlowerIcon, "red-coin": RedCoinIcon, heart: HeartIcon } as const;

const CHIP_ICONS: Record<string, LucideIcon> = {
  tick: Check,
  coins: Coins,
  pup: Dog,
  stopwatch: Timer,
  craft: Scissors,
  sprout: Sprout,
  score: Medal,
  challenge: Swords,
  costume: Shirt,
  star: Star,
  // Stellar Blade
  mission: Flag,
  boss: Skull,
  ending: Clapperboard,
  story: BookHeart,
  quest: ScrollText,
  request: ClipboardList,
  can: CupSoda,
  fish: Fish,
  camp: Tent,
  trophy: Trophy,
  upgrade: ArrowBigUpDash,
  combat: Swords,
  // Elden Ring
  legendary: Crown,
  ash: Ghost,
  armor: Shield,
  map: MapIcon,
  tear: Droplet,
  memory: Brain,
  pouch: Backpack,
  scadutree: TreeDeciduous,
  "revered-ash": Flame,
  // FF7 Remake Intergrade
  hard: Gauge,
  disc: Disc3,
  weapon: Sword,
  summon: Sparkles,
  manuscript: BookOpen,
  dress: Shirt,
  colosseum: Swords,
  condor: Castle,
  flyer: Newspaper,
  box: Box,
  intel: FileText,
  minigame: Gamepad2,
  extra: Star,
};

/**
 * Every icon key with its own icon. The game import tool (/dev/import) warns
 * about keys outside this list, and docs/game-import-format.md lists them all
 * (a unit test keeps the two in step).
 */
export const TRACKABLE_ICON_KEYS: readonly string[] = [...Object.keys(CHIP_ICONS), ...Object.keys(ART)];

export function hasArt(icon: string): icon is keyof typeof ART {
  return icon in ART;
}

/** Collectible art (flowers, red coins, hearts) in its outline or filled state. */
export function ArtIcon({ icon, filled, className }: { icon: keyof typeof ART; filled: boolean; className?: string }) {
  const Art = ART[icon];
  return <Art filled={filled} className={className} />;
}

/** A small line icon for chips and pip buttons without their own art. */
export function ChipIcon({ icon, className }: { icon: string; className?: string }) {
  const Icon = CHIP_ICONS[icon] ?? Check;
  return <Icon aria-hidden="true" className={cn("size-4 shrink-0", className)} strokeWidth={2.4} />;
}
