// Import React state.
import { useState } from "react";
// Import the star icon used by the rating card.
import { MdStar } from "react-icons/md";
// Import the SEO helper.
import Seo from "../components/layout/Seo";
// Import shared building blocks.
import PageHero from "../components/shared/PageHero";
import CTABanner from "../components/shared/CTABanner";
// Import the services page sections.
import ProgramsExplorer from "../components/services/ProgramsExplorer";
import WeeklySchedule from "../components/services/WeeklySchedule";
import GoalMatchmaking from "../components/services/GoalMatchmaking";
import PersonalTraining from "../components/services/PersonalTraining";
// Import data and constants.
import { servicesHero, servicesCta } from "../data/services";

// Services page: owns the shared program filter so the goal cards can drive the explorer.
export default function ServicesPage() {
  // Track the selected program category and the search text.
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");

  // Apply a category from a goal card and scroll the explorer into view.
  const handleSelectGoal = (filter) => {
    // Update the category filter.
    setCategory(filter);
    // Clear any previous search so results are visible.
    setQuery("");
    // Scroll back to the programs grid.
    document
      .getElementById("programs")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Render the sections in the order defined by the design.
  return (
    <>
      <Seo
        title="Services & Programs"
        description="Explore women-only strength, HIIT, Pilates, yoga and dance classes plus 1-on-1 personal training at SMARTGYM."
      />
      <PageHero
        tag={servicesHero.tag}
        tagIcon={servicesHero.tagIcon}
        title={servicesHero.title}
        highlight={servicesHero.highlight}
        description={servicesHero.description}
        pills={servicesHero.pills}
        image={servicesHero.image}
        imageAlt={servicesHero.imageAlt}
      >
        {/* Community rating card floating over the photograph. */}
        <div className="absolute bottom-3 right-3 rounded-2xl bg-white px-3 py-2 text-charcoal shadow-card-hover">
          <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-muted">
            <MdStar aria-hidden="true" className="size-3 text-gold" />
            {servicesHero.ratingLabel}
          </p>
          <p className="text-sm font-extrabold leading-tight">
            {servicesHero.ratingValue}{" "}
            <span className="text-[10px] font-medium text-muted">
              {servicesHero.ratingCaption}
            </span>
          </p>
        </div>
      </PageHero>

      {/* Anchor target used by the goal cards. */}
      <div id="programs">
        <ProgramsExplorer
          category={category}
          onCategoryChange={setCategory}
          query={query}
          onQueryChange={setQuery}
        />
      </div>
      <WeeklySchedule />
      <GoalMatchmaking onSelectGoal={handleSelectGoal} />
      <PersonalTraining />
      <CTABanner
        variant="dark"
        tagIcon={servicesCta.tagIcon}
        title={servicesCta.title}
        highlight={servicesCta.highlight}
        description={servicesCta.description}
      />
    </>
  );
}
