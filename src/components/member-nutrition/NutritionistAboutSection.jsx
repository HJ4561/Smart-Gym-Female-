// Import shared pieces.
import Reveal from "../ui/Reveal";
import PanelCard from "../member-shared/PanelCard";
// Import texts.
import { nutritionistDetailText } from "../../data/member/nutritionistDetail";

// Biography of the specialist and the three steps that explain how a plan works.
export default function NutritionistAboutSection({ nutritionist }) {
  // Read the texts of the section.
  const { aboutTitle, emptyBio, how } = nutritionistDetailText;

  // Render the biography card, then the steps card.
  return (
    <div className="flex min-w-0 flex-col gap-2.5">
      <Reveal from="left" distance={50} duration={0.7}>
        <PanelCard>
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-gold-dark">
            {aboutTitle}
          </h3>
          <p className="mt-1 whitespace-pre-line text-[11px] leading-relaxed text-muted sm:text-xs">
            {nutritionist.bio || emptyBio}
          </p>
        </PanelCard>
      </Reveal>
      <Reveal from="left" distance={50} duration={0.7} delay={0.08}>
        <PanelCard>
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-gold-dark">
            {how.title}
          </h3>
          <ol className="mt-2 grid gap-2 sm:grid-cols-3">
            {how.steps.map((step, index) => (
              <li
                key={step.title}
                className="flex flex-col gap-1 rounded-xl bg-alabaster p-3"
              >
                <p className="flex items-center gap-2 text-xs font-extrabold">
                  <span
                    aria-hidden="true"
                    className="grid size-5 shrink-0 place-items-center rounded-full bg-gold text-[10px] font-extrabold text-charcoal"
                  >
                    {index + 1}
                  </span>
                  <step.icon
                    aria-hidden="true"
                    className="size-4 shrink-0 text-gold-dark"
                  />
                  {step.title}
                </p>
                <p className="text-[11px] leading-relaxed text-muted">
                  {step.text}
                </p>
              </li>
            ))}
          </ol>
        </PanelCard>
      </Reveal>
    </div>
  );
}
