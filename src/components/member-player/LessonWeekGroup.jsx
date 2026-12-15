// Import shared pieces.
import StatusPill from "../member-shared/StatusPill";
import LessonListItem from "./LessonListItem";
// Import the texts.
import { playerText } from "../../data/member/player";

// Colour tone of the pill of every week state.
const weekTones = {
  completed: "success",
  active: "neutral",
  upcoming: "muted",
};

// One week of the lesson list: the week title with its state, followed by the lessons of that week.
// A group without a week number (lessons the coach did not place in a week) shows its lessons without a title.
export default function LessonWeekGroup({ group, onSelect }) {
  // Read the texts of the week header.
  const { weekTitle, weekStates } = playerText.lessons;

  // Render the optional header and the lessons.
  return (
    <li className="flex flex-col gap-1.5">
      {group.week !== null && (
        <div className="flex items-center justify-between gap-2 px-0.5 pt-1">
          <p className="text-[11px] font-extrabold uppercase tracking-wider">
            {weekTitle(group.week)}
          </p>
          <StatusPill tone={weekTones[group.state]}>
            {weekStates[group.state]}
          </StatusPill>
        </div>
      )}
      <ul className="flex flex-col gap-1.5">
        {group.lessons.map((lesson) => (
          <LessonListItem key={lesson.id} lesson={lesson} onSelect={onSelect} />
        ))}
      </ul>
    </li>
  );
}
