// Import shared pieces.
import Reveal from "../ui/Reveal";
import PanelCard from "../member-shared/PanelCard";
import StatusPill from "../member-shared/StatusPill";
import LessonWeekGroup from "./LessonWeekGroup";
// Import the texts and the grouping helper.
import { playerText } from "../../data/member/player";
import { groupLessonsByWeek } from "../../utils/buildPlayerModel";

// Scrollable syllabus of the course: every lesson with its state, grouped by week.
export default function LessonList({ lessons, onSelect }) {
  // Read the texts and the icon of the card.
  const { icon: Icon, title, totalSuffix } = playerText.lessons;
  // Group the lessons by week.
  const groups = groupLessonsByWeek(lessons);

  // Render the heading and the weeks; the list scrolls when it is longer than the screen allows.
  return (
    <Reveal from="right" distance={50} duration={0.7} delay={0.05}>
      <PanelCard className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-extrabold sm:text-base">
            <Icon aria-hidden="true" className="size-5 text-gold" />
            {title}
          </h2>
          <StatusPill tone="neutral">
            {lessons.length} {totalSuffix}
          </StatusPill>
        </div>
        <ul className="scrollbar-none flex max-h-96 flex-col gap-2.5 overflow-y-auto">
          {groups.map((group, index) => (
            <LessonWeekGroup
              key={`${group.week ?? "unplaced"}-${index}`}
              group={group}
              onSelect={onSelect}
            />
          ))}
        </ul>
      </PanelCard>
    </Reveal>
  );
}
