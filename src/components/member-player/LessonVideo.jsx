// Import shared pieces.
import Reveal from "../ui/Reveal";
import SmartImage from "../ui/SmartImage";
import Button from "../ui/Button";
// Import the texts and the video helper.
import { playerText } from "../../data/member/player";
import { getVideoKind } from "../../utils/buildPlayerModel";

// Video area of the player. A direct video file plays inside the page, any other address opens in a new tab and a lesson without a video shows its poster with a short note.
// Over the poster sit the category and level of the course, its length in weeks and the title of the course; a playing video keeps its own controls free of overlays.
// The component is created again for every lesson, so each lesson starts from the beginning.
export default function LessonVideo({ course, lesson }) {
  // Read the texts and the icon of the video area.
  const {
    playIcon: PlayIcon,
    linkLabel,
    noVideo,
    previewLabel,
    weeksLabel,
  } = playerText.video;
  // Decide how the video address of the lesson is shown.
  const kind = getVideoKind(lesson.videoUrl);
  // The chip at the top left joins the category and the level of the course.
  const topChip = [course.category, course.levelLabel]
    .filter(Boolean)
    .join(" · ");

  // Render the frame with the content that fits the kind of video.
  return (
    <Reveal from="left" distance={50} duration={0.7}>
      <div className="relative aspect-video overflow-hidden rounded-2xl bg-charcoal shadow-card">
        {kind === "file" ? (
          <video
            src={lesson.videoUrl}
            controls
            preload="metadata"
            poster={course.poster || undefined}
            aria-label={lesson.title}
            className="size-full bg-charcoal object-contain"
          />
        ) : (
          <>
            <SmartImage src={course.poster} alt="" />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-linear-to-t from-charcoal/80 via-transparent to-charcoal/30"
            />
            {/* Chips at the top: the category with the level, and the length of the course. */}
            <div className="absolute inset-x-2.5 top-2.5 flex items-start justify-between gap-2 sm:inset-x-3 sm:top-3">
              {topChip ? (
                <span className="max-w-[70%] truncate rounded-md bg-charcoal/70 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-white sm:text-[11px]">
                  {topChip}
                </span>
              ) : (
                <span />
              )}
              {course.durationWeeks > 0 && (
                <span className="shrink-0 rounded-md bg-charcoal/70 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-white sm:text-[11px]">
                  {weeksLabel(course.durationWeeks)}
                </span>
              )}
            </div>
            {/* A streaming page cannot be embedded, so the link opens it in a new tab. */}
            {kind === "link" && (
              <div className="absolute inset-0 grid place-items-center">
                <Button
                  href={lesson.videoUrl}
                  icon={<PlayIcon aria-hidden="true" />}
                >
                  {linkLabel}
                </Button>
              </div>
            )}
            {/* Caption at the bottom: the preview label with the title of the course, and the note when the lesson has no video. */}
            <div className="absolute inset-x-2.5 bottom-2.5 flex flex-col gap-1.5 sm:inset-x-3 sm:bottom-3">
              <p className="min-w-0 text-white">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-white/80">
                  {previewLabel}
                </span>
                <span className="block truncate text-sm font-extrabold sm:text-base">
                  {course.title}
                </span>
              </p>
              {kind === "none" && (
                <p className="w-fit max-w-full rounded-md bg-charcoal/70 px-2 py-1 text-[11px] text-white">
                  {noVideo}
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </Reveal>
  );
}
