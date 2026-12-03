import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { initials } from "@/lib/profiles/initials";
import { cn } from "@/lib/utils";

/**
 * A player's avatar: their sign-in photo, or initials on the accent while it
 * loads or if it fails (docs/spec.md, "Profile"). The "use initials" setting
 * arrives with settings (phase 0.5, step 3).
 */
export function ProfileAvatar({
  name,
  url,
  className,
  textClassName,
}: {
  name: string;
  url: string | null;
  /** Size and frame. */
  className?: string;
  /** Size of the initials. */
  textClassName?: string;
}) {
  return (
    <Avatar className={cn("after:hidden", className)}>
      {/* Google photos refuse requests that carry our page as the referrer. */}
      {url && <AvatarImage src={url} alt="" referrerPolicy="no-referrer" />}
      <AvatarFallback className={cn("bg-(--accent) font-(family-name:--font-display) font-bold text-(--on-accent)", textClassName)}>
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  );
}
