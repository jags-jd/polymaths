import Image from "next/image";

import logo from "@/public/brand/polymaths-logo.png";

/**
 * The Polymaths wordmark (Jan's logo, 2026-12-07): red on the white site
 * header, the same on every page. A trimmed, transparent copy of Jan's
 * file at 120px tall; shown 28px tall, so it stays sharp up to 4×.
 */
export function Logo({ height = 28, priority = false }: { height?: number; priority?: boolean }) {
  return <Image src={logo} alt="Polymaths" height={height} width={Math.round((height * logo.width) / logo.height)} priority={priority} />;
}
