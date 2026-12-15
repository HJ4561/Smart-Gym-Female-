// Import the icons used by the guided player.
import {
  MdPlayArrow,
  MdVerified,
  MdCheckCircle,
  MdArrowForward,
  MdMenuBook,
  MdDonutLarge,
  MdViewTimeline,
  MdCheck,
  MdChevronRight,
  MdGraphicEq,
  MdLock,
  MdFitnessCenter,
  MdPictureAsPdf,
  MdSchool,
  MdWorkspacePremium,
  MdChecklist,
} from "react-icons/md";

// Texts, icons and options of the guided player page.
export const playerText = {
  // Header of the page; the description names the week, the lesson number and the coach.
  header: {
    titleId: "player-title",
    description: ({ week, lessonNumber, total, coachName }) =>
      `Week ${week} · Lesson ${lessonNumber} of ${total}${coachName ? ` · ${coachName}` : ""}`,
  },
  // Wording used when the backend leaves a field empty.
  model: {
    courseTitle: "Your course",
    lessonTitle: (order) => `Lesson ${order}`,
    weekPattern: (week) => `Week ${week}`,
    weekDayPattern: (week, day) => `Week ${week} · Day ${day}`,
  },
  // Switcher with the courses of the member; it is shown only when the member has more than one course.
  courses: {
    title: "My courses",
    openLabel: "Open",
    completedLabel: "Completed",
    doneSuffix: "done",
  },
  // Banner on top of the page: the state of the curriculum and the button that starts a workout.
  hero: {
    liveLabel: "Live curriculum",
    completeLabel: "Course complete",
    curriculumLabel: "Curriculum",
    startLabel: "Start workout",
    startingLabel: "Starting...",
    continueLabel: "Continue workout",
    startIcon: MdPlayArrow,
    startError: "We could not start your workout. Please try again.",
  },
  // Video area.
  video: {
    playIcon: MdPlayArrow,
    linkLabel: "Watch lesson video",
    noVideo: "No video has been added for this lesson yet.",
    previewLabel: "Course preview",
    weeksLabel: (count) => `${count} ${count === 1 ? "week" : "weeks"}`,
  },
  // Lesson information card.
  lesson: {
    numberPrefix: "Lesson",
    completeLabel: "Mark as complete",
    completedLabel: "Completed",
    completeIcon: MdCheckCircle,
    nextLabel: "Next lesson",
    nextIcon: MdArrowForward,
    saving: "Saving...",
    undoLabel: "Undo completion",
    undoConfirmLabel: "Tap again to undo",
    undoneNotice: "Lesson marked as not done.",
    undoError: "We could not undo this lesson. Please try again.",
    saveError: "We could not save your progress. Please try again.",
  },
  // Coach card under the lesson notes.
  coach: {
    verifiedIcon: MdVerified,
    categoryLabel: "Category",
    credentialsLabel: "Credentials",
    credentialsIcon: MdWorkspacePremium,
    yearsSuffix: "yrs",
    yearsLabel: "Years of experience",
  },
  // Notes card.
  notes: {
    icon: MdMenuBook,
    title: "Lesson notes",
    overviewTitle: "Lesson overview",
    pdfLabel: "Download lesson PDF",
    pdfIcon: MdPictureAsPdf,
    fallback: "Your coach will add written notes for this lesson soon.",
  },
  // Progress card.
  progress: {
    icon: MdDonutLarge,
    title: "Course progress",
    completedLabel: "Completed",
    finishedSuffix: "lessons finished",
    remainingPrefix: "Estimated completion:",
    remainingSuffix: "remaining",
    finishedText: "Course finished",
    statusLabels: { active: "Active", completed: "Completed" },
    ringLabel: "Course completion",
    weekOf: (week, total) => `Week ${week} of ${total}`,
  },
  // Lesson list, grouped by week.
  lessons: {
    icon: MdViewTimeline,
    title: "Lessons",
    totalSuffix: "Total",
    doneIcon: MdCheck,
    openIcon: MdChevronRight,
    playingIcon: MdPlayArrow,
    waveIcon: MdGraphicEq,
    lockedIcon: MdLock,
    completedWord: "Completed",
    playingWord: "Now playing",
    nextWord: "Up next",
    lockedWord: "Upcoming",
    weekTitle: (week) => `Week ${String(week).padStart(2, "0")}`,
    weekStates: {
      completed: "Completed",
      active: "In progress",
      upcoming: "Upcoming",
    },
  },
  // Strip at the bottom of the page that sends the member to the Machine Guide and starts a workout to log sets.
  training: {
    icon: MdChecklist,
    title: "Train this module",
    text: "Start a workout, then log every set in the Machine Guide by scanning each machine, so your records stay up to date.",
    machineGuideLabel: "Open Machine Guide",
    logLabel: "Log workout",
    startingLabel: "Starting...",
    logIcon: MdFitnessCenter,
  },
  // States of the page when there is no course to show.
  empty: {
    icon: MdSchool,
    title: "You have not started a course yet",
    text: "Enroll in a course and its lessons will appear here.",
    actionLabel: "Browse courses",
  },
  locked: {
    icon: MdLock,
    title: "You are not enrolled in this course",
    text: "Enroll in the course to open its lessons.",
    actionLabel: "Browse courses",
  },
  // Messages of the loading and error states.
  loadingLabel: "Loading your lesson...",
  errorMessage: "We could not load your lesson right now.",
};
