// Import shared pieces.
import SectionTag from "../ui/SectionTag";
import HighlightedText from "../ui/HighlightedText";
import Reveal from "../ui/Reveal";
// Import the class merging helper.
import { cn } from "../../utils/cn";

// Standard section introduction made of a tag pill, a headline and an optional description.
export default function SectionHeading({
  tag,
  tagIcon,
  title,
  highlight,
  subtitle,
  align = "center",
  id,
  className,
  titleClassName,
}) {
  // Decide the alignment classes once so the markup stays readable.
  const isCenter = align === "center";
  // Render the tag, the headline and the subtitle stacked with tight spacing; each part slides in from a different side.
  return (
    <div
      className={cn(
        "flex flex-col gap-2",
        isCenter ? "items-center text-center" : "items-start text-left",
        className,
      )}
    >
      {tag && (
        <Reveal from="left">
          <SectionTag icon={tagIcon}>{tag}</SectionTag>
        </Reveal>
      )}
      <Reveal
        as="h2"
        from="right"
        delay={0.1}
        id={id}
        className={cn(
          "text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl",
          titleClassName,
        )}
      >
        <HighlightedText text={title} highlight={highlight} />
      </Reveal>
      {subtitle && (
        <Reveal
          as="p"
          from="left"
          delay={0.2}
          className={cn(
            "max-w-xl text-xs leading-relaxed text-muted sm:text-sm",
            isCenter && "mx-auto",
          )}
        >
          {subtitle}
        </Reveal>
      )}
    </div>
  );
}
