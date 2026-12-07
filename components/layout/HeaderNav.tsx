"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { HEADER_FOCUS } from "@/components/layout/header-styles";
import { cn } from "@/lib/utils";

/**
 * The header's page links (desktop; on phones the logo is "Games" and your
 * profile is in the avatar menu). The current one is marked, in the header's
 * own colours so it reads on every game's bar.
 */
export function HeaderNav({ ign }: { ign: string | null }) {
  const pathname = usePathname();
  const links = [
    { href: "/", label: "Games", current: pathname === "/" || pathname.startsWith("/games/") },
    ...(ign ? [{ href: `/u/${ign}`, label: "Profile", current: pathname.toLowerCase() === `/u/${ign}`.toLowerCase() }] : []),
  ];

  return (
    <nav aria-label="Main" className="hidden items-center gap-1 sm:flex">
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          aria-current={l.current ? "page" : undefined}
          className={cn(
            HEADER_FOCUS,
            "rounded-lg px-3 py-1.5 text-sm font-semibold opacity-75 transition-opacity hover:opacity-100",
            l.current && "bg-[color-mix(in_srgb,currentColor_12%,transparent)] opacity-100",
          )}
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
