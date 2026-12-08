import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { initials } from "@/lib/profiles/initials";
import { cn } from "@/lib/utils";

/**
 * A player's avatar: their sign-in photo, or initials on the accent while it
 * loads or if it fails (docs/spec.md, "Profile"). Pass `url={null}` when the
 * player chose "Use initials instead of my photo" (queries already do).
 */
export function ProfileAvatar({
  name,
  url,
  className,
  textClassName,
  ...rest
}: {
  name: string;
  url: string | null;
  /** Size and frame. */
  className?: string;
  /** Size of the initials. */
  textClassName?: string;
  /** Hooks for a look's CSS. */
  "data-pf"?: string;
}) {
  return (
    <Avatar {...rest} className={cn("after:hidden", className)}>
      {/* Google photos refuse requests that carry our page as the referrer. */}
      {/* Photo and initials take the frame's corners (round, or a preset's square). */}
      {url && <AvatarImage src={url} alt="" referrerPolicy="no-referrer" className="rounded-[inherit]" />}
      <AvatarFallback className={cn("rounded-[inherit] bg-(--accent) font-(family-name:--font-display) [font-weight:var(--display-weight,700)] text-(--on-accent)", textClassName)}>
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  );
}
