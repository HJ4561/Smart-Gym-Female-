// Import shared pieces.
import Reveal from "../ui/Reveal";
import PanelCard from "../member-shared/PanelCard";
import ProgressMeter from "../member-shared/ProgressMeter";
// Import texts.
import { trainerDetailText } from "../../data/member/trainerDetail";

// Card with the impact of the coach: the clients trained, the reviews and the years of experience, each with a bar that fills towards its own goal.
export default function TrainerImpactCard({ trainer }) {
  // Read the texts and the icon of the card.
  const { title, subtitle, icon: Icon, items } = trainerDetailText.impact;
  // The values of the coach by the identifier of each tile.
  const values = {
    students: trainer.students,
    reviews: trainer.reviews,
    years: trainer.years,
  };

  // Render the heading and one tile per figure.
  return (
    <Reveal from="left" distance={50} duration={0.7} delay={0.05}>
      <PanelCard
        as="section"
        aria-labelledby="coach-impact-title"
        className="flex flex-col gap-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
          <h2
            id="coach-impact-title"
            className="flex items-center gap-2 text-sm font-extrabold sm:text-base"
          >
            <Icon aria-hidden="true" className="size-5 text-gold" />
            {title}
          </h2>
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted">
            {subtitle}
          </span>
        </div>
        <ul className="grid gap-2 sm:grid-cols-3">
          {items.map((item) => {
            const value = values[item.id];
            return (
              <li
                key={item.id}
                className="flex min-w-0 flex-col gap-1.5 rounded-xl bg-alabaster p-3"
              >
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted">
                  {item.label}
                </p>
                <p className="flex items-baseline gap-1 text-2xl font-extrabold leading-none">
                  {value}
                  {item.unit && (
                    <span className="text-[11px] font-semibold text-muted">
                      {item.unit}
                    </span>
                  )}
                </p>
                <ProgressMeter
                  value={Math.min(100, Math.round((value / item.cap) * 100))}
                  label={item.label}
                />
                <p className="text-[9px] font-bold uppercase tracking-wider text-muted">
                  {item.caption}
                </p>
              </li>
            );
          })}
        </ul>
      </PanelCard>
    </Reveal>
  );
}
