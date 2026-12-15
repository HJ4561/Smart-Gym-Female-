// Import the icons used by the dashboard texts.
import {
  MdFingerprint,
  MdLocalFireDepartment,
  MdCreditCard,
  MdFitnessCenter,
  MdSportsVolleyball,
  MdEmojiEvents,
  MdQrCodeScanner,
  MdQrCode2,
  MdTimer,
  MdPlayArrow,
  MdAdd,
  MdMonitorHeart,
  MdSpeed,
  MdSelfImprovement,
  MdVideocam,
  MdSchedule,
  MdCardMembership,
  MdCardGiftcard,
} from "react-icons/md";

// Texts and icons of the dashboard page.
export const dashboardText = {
  // Number of training days in a row that fills the streak progress strip.
  streakGoalDays: 12,
  // Header block with the welcome message.
  header: {
    passPrefix: "Biometric pass ID",
    passIcon: MdFingerprint,
    syncedLabel: "Facility synced",
    welcomePrefix: "Welcome back,",
    intro: "Start your first workout to begin tracking your progress.",
    // Summary line for a member who has trained before; the tonnage is left out while it is zero.
    introReturning: (workouts, tonnageKg) => {
      const noun = workouts === 1 ? "workout" : "workouts";
      const count = workouts.toLocaleString("en-US");
      if (tonnageKg > 0) {
        const moved = Math.round(tonnageKg).toLocaleString("en-US");
        return `You've logged ${count} ${noun} and moved ${moved} kg total.`;
      }
      return `You've logged ${count} ${noun} so far.`;
    },
  },
  // Streak card in the header.
  streak: {
    icon: MdLocalFireDepartment,
    unit: "days",
    caption: "streak active",
    targetPrefix: "Target",
    targetSuffix: "to PR",
  },
  // Banner shown to members without an active plan.
  banner: {
    icon: MdCreditCard,
    title: "No active tier detected on Biometric Pass",
    descriptionPrefix:
      "Unlock full floor biometric sync, smart rig analytics and 1-on-1 bookings from",
    descriptionSuffix: "/month.",
    actionLabel: "Choose a plan",
    // Button label for a member whose membership exists but is not running.
    renewLabel: "Renew membership",
  },
  // Card with the running plan: time left, dates and the progress of the plan.
  membershipCard: {
    ariaLabel: "Current membership",
    icon: MdCardMembership,
    eyebrow: "Membership",
    fallbackPlanName: "Plan",
    monthWords: { one: "Month", many: "Months" },
    dayWords: { one: "Day", many: "Days" },
    leftLabel: "left",
    expiredLabel: "Expired",
    endsTodayLabel: "Ends today",
    startedLabel: "Started (approved)",
    expiresLabel: "Expires",
    progressCaption: (daysLeft, totalDays) =>
      `${daysLeft} of ${totalDays} days left`,
    progressLabel: (percent) => `${percent}% of the plan is used`,
  },
  // Card that invites friends with the referral link of the member.
  invite: {
    ariaLabel: "Invite a friend",
    icon: MdCardGiftcard,
    eyebrow: "Invite a friend",
    description: (reward) =>
      `Get SAR ${reward} locker credit when a friend joins with your link. It's saved for you and ready when locker credit launches.`,
    joinedLabel: "Joined",
    earnedLabel: "SAR earned",
    linkLabel: "Your invitation link",
    copyLabel: "Copy link",
    copiedLabel: "Copied",
    shareLabel: "Share",
    codeNote: (code) =>
      `Your code: ${code} · The credit arrives once the gym approves their membership.`,
  },
  // Four statistic cards.
  stats: {
    workouts: {
      label: "Total workouts",
      icon: MdFitnessCenter,
      caption: "No recent activity",
      captionSuffix: "workouts in the last 30 days",
    },
    tonnage: {
      label: "30-day tonnage",
      icon: MdSportsVolleyball,
      unit: "kg",
      caption: "Total volume lifted",
    },
    streak: {
      label: "Current streak",
      icon: MdLocalFireDepartment,
      unit: "days",
      caption: "Training days in a row",
    },
    records: {
      label: "Personal records",
      icon: MdEmojiEvents,
      captionSuffix: "exercises tracked",
    },
  },
  // Machine QR scanner card.
  scanner: {
    eyebrow: "Instant machine guide",
    badge: "QR",
    title: "Machine QR",
    highlight: "scanner",
    description: "Open the guide of any machine in seconds.",
    readerIcon: MdQrCodeScanner,
    readerTitle: "Scan the machine QR code",
    readerDescription:
      "Use your phone camera on the code printed on the machine, or type its tag below.",
    manualLabel: "Machine QR tag",
    manualPlaceholder: "e.g. SG-MCH-0B1022",
    connectLabel: "Open",
    entryPassIcon: MdQrCode2,
    entryPassLabel: "My entry pass",
    machinesIcon: MdFitnessCenter,
    machinesLabel: "All machines",
    // Camera reader of the card.
    openCameraLabel: "Tap to open the camera",
    scanningTitle: "Point the camera at the QR code",
    scanningDescription: "The guide opens as soon as the code is read.",
    closeCameraLabel: "Close camera",
    startingLabel: "Starting the camera...",
    errors: {
      unsupported:
        "The camera is not available here. Open the site over a secure connection or type the machine tag below.",
      denied:
        "Camera access is blocked. Allow it in your browser settings or type the machine tag below.",
      failed:
        "We could not start the camera. Type the machine tag below instead.",
      notMachine:
        "This code is not a machine tag. Scan the QR code printed on the machine.",
    },
  },
  // Session starter card.
  session: {
    eyebrow: "Ready · start your first session",
    title: "Ready for today's",
    highlight: "session",
    statusIcon: MdTimer,
    statusLabel: "Ready",
    activeLabel: "In progress",
    emptyIcon: MdFitnessCenter,
    emptyTitle: "No active workout in progress.",
    emptyDescription:
      "Start a synchronized session to automatically record velocity, reps and kinetic tonnage.",
    startIcon: MdPlayArrow,
    startLabel: "Start workout",
    templatesLabel: "Quick launch template:",
    defaultName: "Workout",
    startedPrefix: "Started",
    setsLabel: "sets",
    exercisesLabel: "exercises",
    noExercisesHint:
      "No exercises yet — scan a machine or open the Machine Guide to log your first set.",
    addIcon: MdAdd,
    addExerciseLabel: "Add exercise",
    finishLabel: "Finish workout",
    finishingLabel: "Finishing...",
    errorMessage: "We could not update your workout. Please try again.",
  },
  // Snapshot of the last finished workout.
  snapshot: {
    icon: MdMonitorHeart,
    eyebrow: "Latest session summary",
    title: "Last session snapshot",
    highlight: "snapshot",
    emptyMessage: "Finish your first workout to see its summary here.",
    // Value shown when the backend has no number for a tile.
    emptyValue: "--",
    calories: {
      label: "Calories burned",
      icon: MdLocalFireDepartment,
      unit: "kcal",
    },
    volume: { label: "Volume lifted", icon: MdFitnessCenter, unit: "kg" },
    velocity: { label: "Average bar speed", icon: MdSpeed, unit: "m/s" },
    effort: { label: "Average effort (RPE)", icon: MdSelfImprovement },
    durationSuffix: "min session",
    setsLabel: "sets",
    repsLabel: "reps",
    velocityNote: "Mean across all sets",
    effortNote: "Rate of perceived exertion",
  },
  // Suggestion cards of the day from the backend, next to the live load of the gym floor.
  directives: {
    eyebrow: "Based on your activity",
    title: "For you today",
    highlight: "today",
    // Label of the button of a suggestion card when the backend sends no label.
    defaultActionLabel: "Open",
    masterclassIcon: MdVideocam,
    continueLabel: "Continue",
    browseLabel: "Browse courses",
    metaIcon: MdSchedule,
    moduleMetaSuffix: "min · course module",
    nextWorkoutBadge: "Up next",
    fallbackBadge: "Suggested",
    fallbackTitle: "Browse our courses",
    fallbackDescription:
      "Enrol in a course and your next workout will be suggested here.",
    floorEyebrow: "Floor live load",
    floorTitle: "Live floor load",
    floorMembersSuffix: "members on the floor",
    floorUnavailable: "The live floor load is not available right now.",
    windowPrefix: "Peak window",
    windowIcon: MdSchedule,
  },
  // Recent sessions table.
  logs: {
    title: "Recent training logs",
    highlight: "logs",
    subtitle:
      "Verified machine telemetry and load volume recordings from biometric kiosks.",
    ranges: [
      { id: "7", label: "7 days", maxDaysAgo: 7 },
      { id: "30", label: "30 days", maxDaysAgo: 30 },
      { id: "all", label: "All time", maxDaysAgo: Infinity },
    ],
    defaultRange: "7",
    columns: [
      "Date",
      "Discipline & regimen",
      "Duration",
      "Gross tonnage",
      "Status",
    ],
    emptyMessage: "No sessions were recorded in this period yet.",
    prLabel: "PR",
    // Counts shown under the name of a workout; a count that the backend did not send is left out.
    exercisesLabel: (count) =>
      count === 1 ? "1 exercise" : `${count} exercises`,
    setsLabel: (count) => (count === 1 ? "1 set" : `${count} sets`),
    // Number of rows shown at first and added by every press of the show more button.
    pageSize: 10,
    showMoreLabel: "Show more",
    statusLabels: {
      completed: "Completed",
      in_progress: "In progress",
      other: "Other",
    },
  },
  // Messages of the loading and error states.
  loadingLabel: "Loading your dashboard...",
  errorMessage: "We could not load your dashboard right now.",
};
