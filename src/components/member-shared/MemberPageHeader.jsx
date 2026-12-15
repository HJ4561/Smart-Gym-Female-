// Import shared pieces.
import HighlightedText from "../ui/HighlightedText";
import Reveal from "../ui/Reveal";
// Import the class merging helper.
import { cn } from "../../utils/cn";

// Text block of a page introduction: a small headline with a gold phrase and a one-line description.
export function MemberPageTitle({
  title,
  highlight,
  description,
  titleId = "member-page-title",
  className,
}) {
  // Render the headline and the description under each other.
  return (
    <div
      className={cn(
        "flex min-w-0 flex-1 flex-col items-start gap-0.5",
        className,
      )}
    >
      {/* The headline slides in from the left. */}
      <Reveal
        as="h1"
        from="left"
        distance={40}
        duration={0.6}
        id={titleId}
        className="text-lg font-extrabold leading-tight tracking-tight sm:text-xl"
      >
        <HighlightedText text={title} highlight={highlight} />
      </Reveal>
      {/* The description stays on a single line and is cut with an ellipsis when the screen is too narrow. */}
      <Reveal
        as="p"
        from="up"
        distance={24}
        duration={0.6}
        delay={0.1}
        title={description}
        className="max-w-full truncate text-[11px] leading-snug text-muted sm:text-xs"
      >
        {description}
      </Reveal>
    </div>
  );
}

// Compact introduction of a member or admin page: a small headline with a gold phrase, a one-line description and an optional slot for actions.
export default function MemberPageHeader({
  title,
  highlight,
  description,
  titleId,
  className,
  children,
}) {
  // Render the text block on the left and the optional actions on the right.
  return (
    <header
      className={cn(
        "flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3",
        className,
      )}
    >
      <MemberPageTitle
        title={title}
        highlight={highlight}
        description={description}
        titleId={titleId}
      />
      {/* Actions and small status items supplied by the page, kept together on one compact row. */}
      {children && (
        <Reveal
          from="right"
          distance={40}
          duration={0.6}
          delay={0.15}
          className="flex max-w-full shrink-0 flex-wrap items-center gap-1.5 sm:justify-end"
        >
          {children}
        </Reveal>
      )}
    </header>
  );
}
