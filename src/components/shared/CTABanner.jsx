// Import React helpers.
import { useId } from "react";
// Import the arrow icon.
import { MdArrowForward } from "react-icons/md";
// Import shared pieces.
import Container from "../ui/Container";
import SectionTag from "../ui/SectionTag";
import HighlightedText from "../ui/HighlightedText";
import Reveal from "../ui/Reveal";
import Button from "../ui/Button";
// Import the class merging helper, route constants and shared banner text.
import { cn } from "../../utils/cn";
import { ROUTES } from "../../constants/routes";
import { ctaBannerText } from "../../data/ctaBanner";

// Colour themes of the two banner variants, kept together so the markup stays readable.
const themes = {
  // Deep charcoal banner with gold glows.
  dark: {
    frame: "bg-linear-to-br from-gold via-gold/30 to-gold/70 shadow-hero",
    surface:
      "bg-linear-to-br from-charcoal via-[#2b2618] to-[#161616] text-white",
    dots: "text-white/10",
    ring: "border-gold/15",
    orbPrimary: "bg-gold/30",
    orbSecondary: "bg-gold/15",
    tag: "bg-gold/20 text-gold",
    highlight: "text-gold",
    description: "text-white/75",
    perk: "border-white/15 bg-white/5 text-white/85",
    perkIcon: "text-gold",
    panel: "border-white/10 bg-white/5",
    pulse: "bg-gold/50",
    panelIcon: "bg-gold text-charcoal",
    panelCaption: "text-white/65",
    contactVariant: "primary",
  },
  // Warm gold banner with charcoal text.
  gold: {
    frame: "bg-linear-to-br from-white/70 via-gold to-gold-deep shadow-gold",
    surface:
      "bg-linear-to-br from-[#f1d26f] via-gold to-[#b98a10] text-charcoal",
    dots: "text-charcoal/10",
    ring: "border-white/25",
    orbPrimary: "bg-white/45",
    orbSecondary: "bg-charcoal/10",
    tag: "bg-charcoal/10 text-charcoal",
    highlight:
      "underline decoration-charcoal/40 decoration-2 underline-offset-4",
    description: "text-charcoal/80",
    perk: "border-charcoal/15 bg-white/30 text-charcoal",
    perkIcon: "text-charcoal",
    panel: "border-charcoal/10 bg-white/30",
    pulse: "bg-charcoal/30",
    panelIcon: "bg-charcoal text-gold",
    panelCaption: "text-charcoal/70",
    contactVariant: "dark",
  },
};

// Full-width call to action with a contact button; extra action buttons are passed as children.
export default function CTABanner({
  variant = "gold",
  tag,
  tagIcon,
  title,
  highlight,
  description,
  showContact = true,
  children,
}) {
  // Pick the colour theme of the requested variant.
  const theme = themes[variant] ?? themes.gold;
  // Read the shared panel content.
  const {
    contactLabel,
    panelIcon: PanelIcon,
    panelTitle,
    panelCaption,
    perksLabel,
    perks,
  } = ctaBannerText;
  // Generate a stable id that links the section to its headline.
  const titleId = useId();

  // Render the banner inside a standard section wrapper.
  return (
    <section data-guide="cta" aria-labelledby={titleId} className="py-8">
      <Container>
        {/* Thin gradient frame that gives the banner a glowing edge. */}
        <div className={cn("rounded-3xl p-px", theme.frame)}>
          <div
            className={cn(
              "relative isolate overflow-hidden rounded-[calc(var(--radius-3xl)-1px)] px-4 py-6 sm:px-8 sm:py-8",
              theme.surface,
            )}
          >
            {/* Decorative layers: dotted texture, floating glows and concentric rings. */}
            <span
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(currentColor_1px,transparent_1px)] bg-size-[18px_18px]",
                theme.dots,
              )}
            />
            <span
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute -right-12 -top-12 -z-10 size-48 rounded-full blur-3xl animate-cta-float motion-reduce:animate-none",
                theme.orbPrimary,
              )}
            />
            <span
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute -bottom-16 -left-10 -z-10 size-44 rounded-full blur-3xl animate-cta-float motion-reduce:animate-none",
                theme.orbSecondary,
              )}
            />
            <span
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute -bottom-14 -right-14 -z-10 size-48 rounded-full border-18",
                theme.ring,
              )}
            />

            {/* Single column on phones, text and action panel side by side from the md breakpoint. */}
            <div className="grid items-center gap-5 md:grid-cols-[1.3fr_1fr] md:gap-6 lg:gap-10">
              {/* Headline, description and studio promises. */}
              <Reveal from="left" className="flex min-w-0 flex-col items-start gap-3">
                {tag && (
                  <SectionTag icon={tagIcon} className={theme.tag}>
                    {tag}
                  </SectionTag>
                )}
                <h2
                  id={titleId}
                  className="text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl"
                >
                  <HighlightedText
                    text={title}
                    highlight={highlight}
                    highlightClassName={theme.highlight}
                  />
                </h2>
                <p
                  className={cn(
                    "max-w-xl text-xs leading-relaxed sm:text-sm",
                    theme.description,
                  )}
                >
                  {description}
                </p>
                <ul
                  aria-label={perksLabel}
                  className="flex flex-wrap gap-1.5"
                >
                  {perks.map(({ icon: Icon, label }) => (
                    <li
                      key={label}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold",
                        theme.perk,
                      )}
                    >
                      <Icon
                        aria-hidden="true"
                        className={cn("size-3.5 shrink-0", theme.perkIcon)}
                      />
                      {label}
                    </li>
                  ))}
                </ul>
              </Reveal>

              {/* Action panel with the contact button and any extra buttons supplied by the page. */}
              <Reveal
                from="right"
                delay={0.15}
                className={cn(
                  "flex min-w-0 flex-col gap-3 rounded-2xl border p-4 backdrop-blur-sm",
                  theme.panel,
                )}
              >
                <div className="flex items-center gap-3">
                  <span className="relative grid size-10 shrink-0 place-items-center">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute inset-0 rounded-full animate-ping motion-reduce:animate-none",
                        theme.pulse,
                      )}
                    />
                    <span
                      className={cn(
                        "relative grid size-10 place-items-center rounded-full",
                        theme.panelIcon,
                      )}
                    >
                      <PanelIcon aria-hidden="true" className="size-5" />
                    </span>
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold">{panelTitle}</p>
                    <p className={cn("text-xs", theme.panelCaption)}>
                      {panelCaption}
                    </p>
                  </div>
                </div>
                {/* Buttons are full width on phones and inside the narrow side panel, and wrap naturally on small tablets. */}
                <div className="grid gap-2 sm:flex sm:flex-wrap md:grid *:w-full sm:*:w-auto md:*:w-full">
                  {showContact && (
                    <Button
                      to={ROUTES.CONTACT}
                      data-mascot="cta-button"
                      variant={theme.contactVariant}
                      className="group relative h-10 overflow-hidden px-5 sm:text-sm"
                      icon={
                        <MdArrowForward
                          aria-hidden="true"
                          className="size-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
                        />
                      }
                    >
                      {/* Soft diagonal light that sweeps across the button to draw attention. */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/40 animate-cta-shine motion-reduce:hidden"
                      />
                      {contactLabel}
                    </Button>
                  )}
                  {children}
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
