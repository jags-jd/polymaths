import { ArrowLeft } from "lucide-react";
import Link from "next/link";

/** The top of every dev tool: the way back to /dev, its name and what it does. */
export function DevToolHeader({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <Link href="/dev" className="mb-2 inline-flex items-center gap-1.5 self-start rounded-md text-sm font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50">
        <ArrowLeft aria-hidden="true" className="size-4" />
        All dev tools
      </Link>
      <h1 className="font-heading text-3xl font-bold tracking-tight">{title}</h1>
      <p className="text-muted-foreground">{children}</p>
    </div>
  );
}
